"use server";

import { readReceipt } from "@/lib/receipt";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import type { ExpenseActionState } from "@/lib/expense-action-state";
import { prisma } from "@/lib/prisma";
import { dollarsToCents } from "@/lib/currency";
import { canManageCreatedRecord } from "@/lib/household-access";
import { splitEvenly } from "@/lib/expense-split";
import { expenseCategories } from "@/lib/expense-categories";

const amountCentsSchema = z.string().transform(dollarsToCents).refine((amount) => amount !== null,
  "Enter an amount between $0.01 and $21,474,836.47 with up to 2 decimal places.").transform((amount) => amount!);

const addExpenseSchema = z.object({
  title: z.string().trim().min(1, "Enter a description.").max(120, "Description is too long."),
  amountCents: amountCentsSchema,
  paidByUserId: z.string().trim().min(1, "Choose who paid."),
  splitUserIds: z.array(z.string().min(1)).min(1, "Choose at least one participant."),
  category: z.enum(expenseCategories),
});

function firstIssueMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the expense details and try again.";
}

async function getMembership() {
  try {
    return await requireHouseholdMember();
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return null;
    }
    throw error;
  }
}

export async function addExpense(
  _previousState: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Your session or household membership has expired. Sign in again.", success: null };

  const parsed = addExpenseSchema.safeParse({
    title: formData.get("title"),
    amountCents: formData.get("amount"),
    paidByUserId: formData.get("paidByUserId"),
    splitUserIds: formData.getAll("splitUserIds"),
    category: formData.get("category") ?? "OTHER",
  });

  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };

  const members = await prisma.householdMember.findMany({
    where: { householdId: membership.householdId },
    select: { userId: true },
  });

  const memberIds = new Set(members.map((member) => member.userId));
  if (!memberIds.has(parsed.data.paidByUserId) || parsed.data.splitUserIds.some((id) => !memberIds.has(id)) || new Set(parsed.data.splitUserIds).size !== parsed.data.splitUserIds.length) {
    return { error: "Choose household members for the payer and split.", success: null };
  }

  const receipt = await readReceipt(formData.get("receipt"));
  if (receipt.error) return { error: receipt.error, success: null };
  try {
    await prisma.expense.create({
      data: {
        householdId: membership.householdId,
        createdByUserId: membership.userId,
        paidByUserId: parsed.data.paidByUserId,
        title: parsed.data.title,
        amountCents: parsed.data.amountCents,
        category: parsed.data.category,
        receipt: receipt.image ? { create: { image: receipt.image } } : undefined,
        participants: { create: splitEvenly(parsed.data.amountCents, parsed.data.splitUserIds) },
      },
    });
  } catch {
    return { error: "We couldn't save this expense. Please try again.", success: null };
  }

  revalidatePath("/dashboard");
  return { error: null, success: "Expense added to the household ledger." };
}

export async function updateExpense(_state: ExpenseActionState, formData: FormData): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Sign in and join a household first.", success: null };
  const parsed = addExpenseSchema.safeParse({ title: formData.get("title"), amountCents: formData.get("amount"),
    paidByUserId: formData.get("paidByUserId"), splitUserIds: formData.getAll("splitUserIds"), category: formData.get("category") ?? "OTHER" });
  const id = z.string().min(1).safeParse(formData.get("expenseId"));
  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };
  if (!id.success) return { error: "Choose an expense.", success: null };
  const receipt = await readReceipt(formData.get("receipt"));
  if (receipt.error) return { error: receipt.error, success: null };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const expense = await tx.expense.findFirst({ where: { id: id.data, householdId: membership.householdId, isSettled: false } });
      if (!expense || (expense.createdByUserId !== membership.userId && membership.role !== "OWNER")) return false;
      const members = await tx.householdMember.findMany({ where: { householdId: membership.householdId }, select: { userId: true } });
      const ids = new Set(members.map((member) => member.userId));
      if (!ids.has(parsed.data.paidByUserId) || parsed.data.splitUserIds.some((userId) => !ids.has(userId)) || new Set(parsed.data.splitUserIds).size !== parsed.data.splitUserIds.length) return false;
      const changed = await tx.expense.updateMany({ where: { id: id.data, householdId: membership.householdId, isSettled: false }, data: {
        title: parsed.data.title, amountCents: parsed.data.amountCents, paidByUserId: parsed.data.paidByUserId, category: parsed.data.category,
      } });
      if (changed.count !== 1) return false;
      if (receipt.image) {
        await tx.receipt.upsert({
          where: { expenseId: id.data },
          create: { expenseId: id.data, image: receipt.image },
          update: { image: receipt.image },
        });
      } else if (formData.has("removeReceipt")) {
        await tx.receipt.deleteMany({ where: { expenseId: id.data } });
      }
      await tx.expenseParticipant.deleteMany({ where: { expenseId: id.data } });
      await tx.expenseParticipant.createMany({ data: splitEvenly(parsed.data.amountCents, parsed.data.splitUserIds).map((share) => ({ expenseId: id.data, ...share })) });
      return true;
    });
    if (!result) return { error: "This expense cannot be edited.", success: null };
  } catch { return { error: "We couldn't update this expense. Refresh and try again.", success: null }; }
  revalidatePath("/dashboard");
  return { error: null, success: "Expense updated." };
}

export async function deleteExpense(_previousState: ExpenseActionState, formData: FormData): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Your session or household membership has expired. Sign in again.", success: null };
  const id = z.string().min(1).safeParse(formData.get("expenseId"));
  if (!id.success) return { error: "Choose an expense.", success: null };
  const expense = await prisma.expense.findFirst({ where: { id: id.data, householdId: membership.householdId, isSettled: false }, select: { createdByUserId: true } });
  if (!expense || (!canManageCreatedRecord(membership.userId, expense.createdByUserId) && membership.role !== "OWNER")) return { error: "Only the creator or owner can remove an unsettled expense.", success: null };
  const result = await prisma.expense.deleteMany({ where: { id: id.data, householdId: membership.householdId, isSettled: false, ...(membership.role === "OWNER" ? {} : { createdByUserId: membership.userId }) } });
  if (!result.count) return { error: "Only the person who added this expense can remove it.", success: null };
  revalidatePath("/dashboard");
  return { error: null, success: "Expense removed." };
}

export async function setSettledExpenseVisibility(_state: ExpenseActionState, data: FormData): Promise<ExpenseActionState> {
  const member = await getMembership();
  if (!member) return { error: "Sign in and join a household first.", success: null };
  const parsed = z.object({ id: z.string().min(1), visibility: z.enum(["hide", "restore"]) })
    .safeParse({ id: data.get("expenseId"), visibility: data.get("visibility") });
  if (!parsed.success) return { error: "Choose a settled expense.", success: null };
  try {
    const expense = await prisma.expense.findFirst({ where: { id: parsed.data.id, householdId: member.householdId, isSettled: true }, select: { id: true } });
    if (!expense) return { error: "This settled expense is unavailable.", success: null };
    const key = { expenseId: expense.id, userId: member.userId };
    if (parsed.data.visibility === "hide") await prisma.settledExpenseDismissal.upsert({ where: { expenseId_userId: key }, create: key, update: {} });
    else await prisma.settledExpenseDismissal.deleteMany({ where: key });
    revalidatePath("/dashboard");
    return { error: null, success: parsed.data.visibility === "hide" ? "Expense removed from your ledger view." : "Expense restored to your ledger view." };
  } catch { return { error: "Could not update the ledger view. Try again.", success: null }; }
}
