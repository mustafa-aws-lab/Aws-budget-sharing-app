"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireHouseholdMember, AuthGuardError } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";
import { householdCovers } from "@/lib/household-covers";
import { dollarsToCents } from "@/lib/currency";

export async function updateCurrency(_state: ActionState, data: FormData): Promise<ActionState> {
  try {
    const member = await requireHouseholdMember();
    const currency = z.enum(["USD", "PKR"]).safeParse(data.get("currency"));
    if (member.role !== "OWNER" || !currency.success) return { error: "Choose a currency as the household owner." };
    await prisma.household.update({ where: { id: member.householdId }, data: { currency: currency.data } });
    revalidatePath("/dashboard");
    return { error: null, success: "Household settings saved." };
  } catch (error) {
    if (error instanceof AuthGuardError) return { error: "Sign in to continue." };
    return { error: "Could not update the currency." };
  }
}

export async function updateDashboardPreferences(_state: ActionState, data: FormData): Promise<ActionState> {
  try {
    const member = await requireHouseholdMember();
    if (member.role !== "OWNER") return { error: "Only the household owner can update dashboard settings." };
    const cover = z.enum(householdCovers).safeParse(data.get("cover"));
    const budgetText = String(data.get("monthlyBudget") ?? "").trim();
    const budget = budgetText ? dollarsToCents(budgetText) : null;
    if (!cover.success || (budgetText && budget === null)) return { error: "Choose a cover and enter a valid positive budget, or leave the budget empty." };
    await prisma.household.update({ where: { id: member.householdId }, data: { cover: cover.data, monthlyBudgetCents: budget } });
    revalidatePath("/dashboard");
    return { error: null, success: "Household settings saved." };
  } catch (error) {
    if (error instanceof AuthGuardError) return { error: "Sign in to continue." };
    return { error: "Could not save dashboard settings." };
  }
}
