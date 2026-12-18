"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import type { ExpenseActionState } from "@/lib/expense-action-state";
import { splitSignature } from "@/lib/expense-split";
import { matchingSettlementIds } from "@/lib/settlement-snapshot";
import { everyoneAcknowledged } from "@/lib/settlement-acknowledgements";

const decisionSchema = z.object({ requestId: z.string().min(1), note: z.string().trim().max(300).optional() });
const failure = (error: string): ExpenseActionState => ({ error, success: null });
const success = (message: string): ExpenseActionState => ({ error: null, success: message });

async function membership() {
  try { return await requireHouseholdMember(); }
  catch (error) { if (error instanceof AuthGuardError) return null; throw error; }
}

async function approveSnapshot(tx: Prisma.TransactionClient, requestId: string, householdId: string, userId: string) {
  const request = await tx.settlementRequest.findFirst({
    where: { id: requestId, householdId, status: "PENDING" },
    include: { expenses: { include: { expense: { include: { participants: true } } } }, acknowledgements: true },
  });
  if (!request) return "This request has already been decided.";
  if (!everyoneAcknowledged(request.acknowledgements)) return "Wait for everyone involved to acknowledge this settlement.";
  const ids = matchingSettlementIds(request.status, request.expenses);
  if (!ids) {
    return "An included expense changed. Cancel or reject this request and create a new one.";
  }
  const updated = await tx.settlementRequest.updateMany({
    where: { id: requestId, householdId, status: "PENDING" },
    data: { status: "APPROVED", decidedByUserId: userId, decidedAt: new Date() },
  });
  if (updated.count !== 1) throw new Error("Request changed");
  const settled = await tx.expense.updateMany({ where: { id: { in: ids }, householdId, isSettled: false }, data: { isSettled: true } });
  if (settled.count !== ids.length) throw new Error("Expenses changed");
  return null;
}

export async function requestSettlement(_state: ExpenseActionState, data: FormData): Promise<ExpenseActionState> {
  const member = await membership();
  if (!member) return failure("Sign in and join a household first.");
  try {
    const selection = z.array(z.object({ id: z.string().min(1), title: z.string(), amountCents: z.number().int().positive() })).min(1).max(5000)
      .safeParse(JSON.parse(String(data.get("expenses") ?? "[]")));
    if (!selection.success || new Set(selection.data.map((item) => item.id)).size !== selection.data.length) return failure("Refresh the expense list and try again.");
    const error = await prisma.$transaction(async (tx) => {
      const pending = await tx.settlementRequest.findFirst({ where: { householdId: member.householdId, status: "PENDING" } });
      if (pending) return "There is already a pending settlement request.";
      const expenses = await tx.expense.findMany({ where: { householdId: member.householdId, isSettled: false, id: { in: selection.data.map((item) => item.id) } }, include: { participants: true } });
      if (expenses.length !== selection.data.length || expenses.some((item) => !selection.data.some((selected) => selected.id === item.id && selected.title === item.title && selected.amountCents === item.amountCents))) return "The expense list changed. Refresh and try again.";
      const totalCents = expenses.reduce((sum, item) => sum + item.amountCents, 0);
      if (totalCents > 2_147_483_647) return "This settlement exceeds the supported amount.";
      const payments = await tx.payment.findMany({ where: { householdId: member.householdId,
        settlementLinks: { none: { request: { status: "APPROVED" } } } }, select: { id: true, fromUserId: true, toUserId: true } });
      const people = new Set([member.userId, ...expenses.flatMap((item) => [item.paidByUserId, ...item.participants.map((share) => share.userId)]),
        ...payments.flatMap((item) => [item.fromUserId, item.toUserId])]);
      const request = await tx.settlementRequest.create({ data: {
        householdId: member.householdId, requestedByUserId: member.userId, totalCents,
        expenses: { create: expenses.map((item) => ({ expenseId: item.id, title: item.title, amountCents: item.amountCents, paidByUserId: item.paidByUserId, splitSignature: splitSignature(item.participants) })) },
        payments: { create: payments.map((item) => ({ paymentId: item.id })) },
        acknowledgements: { create: [...people].map((userId) => ({ userId, acknowledgedAt: userId === member.userId ? new Date() : null })) },
      } });
      return member.role === "OWNER" && people.size === 1 ? await approveSnapshot(tx, request.id, member.householdId, member.userId) : null;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (error) return failure(error);
    revalidatePath("/dashboard");
    return success("Settlement submitted.");
  } catch { return failure("The settlement changed while you were submitting. Refresh and try again."); }
}

export async function acknowledgeSettlement(_state: ExpenseActionState, data: FormData): Promise<ExpenseActionState> {
  const member = await membership();
  if (!member) return failure("Sign in and join a household first.");
  const id = z.string().min(1).safeParse(data.get("requestId"));
  if (!id.success) return failure("Choose a settlement.");
  try {
    const result = await prisma.$transaction(async (tx) => {
      const request = await tx.settlementRequest.findFirst({ where: { id: id.data, householdId: member.householdId, status: "PENDING" } });
      if (!request) return false;
      const updated = await tx.settlementAcknowledgement.updateMany({ where: { requestId: request.id, userId: member.userId, acknowledgedAt: null }, data: { acknowledgedAt: new Date() } });
      return updated.count === 1;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!result) return failure("This acknowledgment is no longer available.");
    revalidatePath("/dashboard");
    return success("Settlement acknowledged.");
  } catch { return failure("The settlement changed. Refresh and try again."); }
}

export async function setSettlementVisibility(_state: ExpenseActionState, data: FormData): Promise<ExpenseActionState> {
  const member = await membership();
  if (!member) return failure("Sign in and join a household first.");
  const parsed = z.object({ id: z.string().min(1), visibility: z.enum(["hide", "restore"]) })
    .safeParse({ id: data.get("requestId"), visibility: data.get("visibility") });
  if (!parsed.success) return failure("Choose a settlement.");
  try {
    const request = await prisma.settlementRequest.findFirst({ where: { id: parsed.data.id, householdId: member.householdId, status: "APPROVED" } });
    if (!request) return failure("This settled entry is unavailable.");
    const key = { requestId: request.id, userId: member.userId };
    if (parsed.data.visibility === "hide") await prisma.settlementDismissal.upsert({ where: { requestId_userId: key }, create: key, update: {} });
    else await prisma.settlementDismissal.deleteMany({ where: key });
    revalidatePath("/dashboard");
    return success(parsed.data.visibility === "hide" ? "Removed from your history." : "Restored to your history.");
  } catch { return failure("Could not update your history. Try again."); }
}

export async function decideSettlement(_state: ExpenseActionState, data: FormData): Promise<ExpenseActionState> {
  const member = await membership();
  if (!member) return failure("Sign in and join a household first.");
  const parsed = decisionSchema.safeParse({ requestId: data.get("requestId"), note: data.get("note") ?? undefined });
  const decision = data.get("decision");
  if (!parsed.success || !["APPROVE", "REJECT", "CANCEL"].includes(String(decision))) return failure("Choose a valid decision.");
  try {
    const error = await prisma.$transaction(async (tx) => {
      const request = await tx.settlementRequest.findFirst({ where: { id: parsed.data.requestId, householdId: member.householdId, status: "PENDING" } });
      if (!request) return "This request has already been decided.";
      if (decision === "CANCEL") {
        if (request.requestedByUserId !== member.userId) return "Only the requester can cancel this request.";
      } else if (member.role !== "OWNER") return "Only the owner can decide this request.";
      if (decision === "APPROVE") return await approveSnapshot(tx, request.id, member.householdId, member.userId);
      const result = await tx.settlementRequest.updateMany({ where: { id: request.id, status: "PENDING" }, data: {
        status: decision === "CANCEL" ? "CANCELLED" : "REJECTED", decidedByUserId: member.userId,
        decidedAt: new Date(), rejectionNote: decision === "REJECT" ? parsed.data.note || null : null,
      } });
      return result.count === 1 ? null : "This request has already been decided.";
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (error) return failure(error);
    revalidatePath("/dashboard");
    return success("Settlement updated.");
  } catch { return failure("The settlement changed while you were deciding. Refresh and try again."); }
}
