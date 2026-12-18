"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireHouseholdMember, AuthGuardError } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";

export async function updateCurrency(_state: ActionState, data: FormData): Promise<ActionState> {
  try {
    const member = await requireHouseholdMember();
    const currency = z.enum(["USD", "PKR"]).safeParse(data.get("currency"));
    if (member.role !== "OWNER" || !currency.success) return { error: "Choose a currency as the household owner." };
    await prisma.household.update({ where: { id: member.householdId }, data: { currency: currency.data } });
    revalidatePath("/dashboard");
    return { error: null };
  } catch (error) {
    if (error instanceof AuthGuardError) return { error: "Sign in to continue." };
    return { error: "Could not update the currency." };
  }
}
