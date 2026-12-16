"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import type { ExpenseActionState } from "@/lib/expense-action-state";
import { prisma } from "@/lib/prisma";

const amountCentsSchema = z
  .string()
  .trim()
  .regex(/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/, "Enter a dollar amount with up to 2 decimal places.")
  .transform((amount) => {
    const [dollars, cents = ""] = amount.split(".");
    return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  })
  .refine(
    (amountCents) =>
      Number.isSafeInteger(amountCents) && amountCents > 0 && amountCents <= 2_147_483_647,
    "Enter an amount between $0.01 and $21,474,836.47.",
  );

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

export async function settleExpenses(
  _previousState: ExpenseActionState,
  _formData: FormData,
): Promise<ExpenseActionState> {
  const membership = await getMembership();
  if (!membership) return { error: "Your session or household membership has expired. Sign in again.", success: null };

  try {
    const result = await prisma.$transaction((transaction) =>
      transaction.expense.updateMany({
        where: {
          householdId: membership.householdId,
          isSettled: false,
        },
        data: { isSettled: true },
      }),
    );

    revalidatePath("/dashboard");
    return {
      error: null,
      success:
        result.count > 0
          ? `${result.count} expense${result.count === 1 ? "" : "s"} marked as settled.`
          : "There were no unsettled expenses to settle.",
    };
  } catch {
    return { error: "We couldn't settle the expenses. Please try again.", success: null };
  }
}
