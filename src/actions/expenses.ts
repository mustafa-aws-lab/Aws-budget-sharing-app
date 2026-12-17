"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import type { ExpenseActionState } from "@/lib/expense-action-state";
import { prisma } from "@/lib/prisma";
import { dollarsToCents } from "@/lib/currency";
import { canManageCreatedRecord } from "@/lib/household-access";

const amountCentsSchema = z.string().transform(dollarsToCents).refine((amount) => amount !== null,
  "Enter an amount between $0.01 and $21,474,836.47 with up to 2 decimal places.").transform((amount) => amount!);

const addExpenseSchema = z.object({
  title: z.string().trim().min(1, "Enter a description.").max(120, "Description is too long."),
  amountCents: amountCentsSchema,
  paidByUserId: z.string().trim().min(1, "Choose who paid."),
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
  });

  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };

  const payer = await prisma.householdMember.findFirst({
    where: {
      householdId: membership.householdId,
      userId: parsed.data.paidByUserId,
    },
    select: { userId: true },
  });

  if (!payer) {
    return { error: "Choose a member of this household as the payer.", success: null };
  }

  try {
    await prisma.expense.create({
      data: {
        householdId: membership.householdId,
        createdByUserId: membership.userId,
        paidByUserId: payer.userId,
        title: parsed.data.title,
        amountCents: parsed.data.amountCents,
      },
    });
  } catch {
    return { error: "We couldn't save this expense. Please try again.", success: null };
  }

  revalidatePath("/dashboard");
  return { error: null, success: "Expense added to the household ledger." };
}

export async function recordPayment(
  _previousState: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Your session or household membership has expired. Sign in again.", success: null };

  try {
    const schema = z.object({ toUserId: z.string().min(1), amountCents: amountCentsSchema });
    const parsed = schema.safeParse({ toUserId: formData.get("toUserId"), amountCents: formData.get("amount") });
    if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };
    if (parsed.data.toUserId === membership.userId) return { error: "Choose another household member as the recipient.", success: null };
    const { calculateNetBalances } = await import("@/lib/balances");
    const result = await prisma.$transaction(async (transaction) => {
      const members = await transaction.householdMember.findMany({ where: { householdId: membership.householdId }, select: { userId: true } });
      if (!members.some((member) => member.userId === parsed.data.toUserId)) return "recipient" as const;
      const [expenses, payments] = await Promise.all([
        transaction.expense.findMany({ where: { householdId: membership.householdId, isSettled: false }, select: { amountCents: true, paidByUserId: true } }),
        transaction.payment.findMany({ where: { householdId: membership.householdId }, select: { amountCents: true, fromUserId: true, toUserId: true } }),
      ]);
      const debts = calculateNetBalances(members.map(({ userId }) => ({ id: userId, name: userId })), expenses, payments);
      const debt = debts.find((item) => item.fromUser.id === membership.userId && item.toUser.id === parsed.data.toUserId);
      if (!debt || parsed.data.amountCents > debt.amountCents) return "amount" as const;
      await transaction.payment.create({ data: {
        householdId: membership.householdId,
        fromUserId: membership.userId,
        toUserId: parsed.data.toUserId,
        recordedByUserId: membership.userId,
        amountCents: parsed.data.amountCents,
      } });
      return "ok" as const;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (result === "recipient") return { error: "The recipient must be in your household.", success: null };
    if (result === "amount") return { error: "Payment must not exceed the amount you currently owe this member.", success: null };

    revalidatePath("/dashboard");
    return {
      error: null,
      success: "Payment recorded in settlement history.",
    };
  } catch {
    return { error: "We couldn't settle the expenses. Please try again.", success: null };
  }
}

export async function deleteExpense(_previousState: ExpenseActionState, formData: FormData): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Your session or household membership has expired. Sign in again.", success: null };
  const id = z.string().min(1).safeParse(formData.get("expenseId"));
  if (!id.success) return { error: "Choose an expense.", success: null };
  const expense = await prisma.expense.findFirst({ where: { id: id.data, householdId: membership.householdId }, select: { createdByUserId: true } });
  if (!expense || !canManageCreatedRecord(membership.userId, expense.createdByUserId)) return { error: "Only the person who created this expense can remove it.", success: null };
  const result = await prisma.expense.deleteMany({ where: { id: id.data, householdId: membership.householdId, createdByUserId: membership.userId } });
  if (!result.count) return { error: "Only the person who added this expense can remove it.", success: null };
  revalidatePath("/dashboard");
  return { error: null, success: "Expense removed." };
}
