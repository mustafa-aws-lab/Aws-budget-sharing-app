"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import type { ChoreActionState } from "@/lib/chore-action-state";
import { prisma } from "@/lib/prisma";
import { nextWeeklyChoreTurn } from "@/lib/chore-rotation";
import { canManageCreatedRecord } from "@/lib/household-access";

const isCalendarDate = (value: string) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const createChoreSchema = z.object({
  title: z.string().trim().min(1, "Enter a chore name.").max(120, "Chore name is too long."),
  assignedUserId: z.string().trim().min(1, "Choose a household member."),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid due date.")
    .refine(isCalendarDate, "Choose a valid due date."),
  frequency: z.enum(["ONCE", "WEEKLY"]),
});

const choreIdSchema = z.object({ choreId: z.string().trim().min(1, "Choose a chore.") });

function firstIssueMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the chore details and try again.";
}

async function getMembership() {
  try {
    return await requireHouseholdMember();
  } catch (error) {
    if (error instanceof AuthGuardError) return null;
    throw error;
  }
}

function signedOutState(): ChoreActionState {
  return {
    error: "Your session or household membership has expired. Sign in again.",
    success: null,
  };
}

export async function createChore(
  _previousState: ChoreActionState,
  formData: FormData,
): Promise<ChoreActionState> {
  const membership = await getMembership();
  if (!membership) return signedOutState();

  const parsed = createChoreSchema.safeParse({
    title: formData.get("title"),
    assignedUserId: formData.get("assignedUserId"),
    dueDate: formData.get("dueDate"),
    frequency: formData.get("frequency"),
  });

  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };

  const assignee = await prisma.householdMember.findFirst({
    where: {
      householdId: membership.householdId,
      userId: parsed.data.assignedUserId,
    },
    select: { userId: true },
  });

  if (!assignee) {
    return { error: "Choose a member of this household as the assignee.", success: null };
  }

  try {
    await prisma.chore.create({
      data: {
        householdId: membership.householdId,
        createdByUserId: membership.userId,
        title: parsed.data.title,
        assignedUserId: assignee.userId,
        dueDate: new Date(`${parsed.data.dueDate}T00:00:00.000Z`),
        frequency: parsed.data.frequency,
      },
    });
  } catch {
    return { error: "We couldn't save this chore. Please try again.", success: null };
  }

  revalidatePath("/dashboard");
  return { error: null, success: "Chore added to the household board." };
}

export async function completeChore(
  _previousState: ChoreActionState,
  formData: FormData,
): Promise<ChoreActionState> {
  const membership = await getMembership();
  if (!membership) return signedOutState();

  const parsed = choreIdSchema.safeParse({ choreId: formData.get("choreId") });
  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const chore = await transaction.chore.findFirst({
        where: {
          id: parsed.data.choreId,
          householdId: membership.householdId,
        },
        select: {
          id: true,
          isCompleted: true,
          frequency: true,
          dueDate: true,
          assignedUserId: true,
        },
      });

      if (!chore) return { kind: "not-found" as const };
      if (chore.isCompleted) return { kind: "already-complete" as const };

      if (chore.frequency === "ONCE") {
        const update = await transaction.chore.updateMany({
          where: {
            id: chore.id,
            householdId: membership.householdId,
            isCompleted: false,
            frequency: "ONCE",
          },
          data: { isCompleted: true },
        });

        return update.count === 1
          ? { kind: "completed" as const }
          : { kind: "changed" as const };
      }

      const householdMembers = await transaction.householdMember.findMany({
        where: { householdId: membership.householdId },
        orderBy: [{ joinedAt: "asc" }, { userId: "asc" }],
        select: { userId: true },
      });

      if (householdMembers.length === 0) return { kind: "no-members" as const };

      const nextTurn = nextWeeklyChoreTurn(
        householdMembers.map((member) => member.userId),
        chore.assignedUserId,
        chore.dueDate,
      );

      const update = await transaction.chore.updateMany({
      where: {
          id: chore.id,
          householdId: membership.householdId,
          isCompleted: false,
          frequency: "WEEKLY",
          dueDate: chore.dueDate,
          assignedUserId: chore.assignedUserId,
        },
        data: {
          dueDate: nextTurn.dueDate,
          assignedUserId: nextTurn.assignedUserId,
        },
      });

      return update.count === 1
        ? { kind: "rescheduled" as const }
        : { kind: "changed" as const };
    });

    if (result.kind === "not-found") {
      return { error: "This chore is no longer on your household board.", success: null };
    }
    if (result.kind === "already-complete") {
      return { error: "This chore has already been completed.", success: null };
    }
    if (result.kind === "changed") {
      return { error: "This chore changed while you were updating it. Refresh and try again.", success: null };
    }
    if (result.kind === "no-members") {
      return { error: "No household members are available to assign this chore.", success: null };
    }

    revalidatePath("/dashboard");
    return {
      error: null,
      success: result.kind === "rescheduled" ? "Weekly chore completed and rescheduled." : "Chore completed.",
    };
  } catch {
    return { error: "We couldn't update this chore. Please try again.", success: null };
  }
}

export async function deleteChore(
  _previousState: ChoreActionState,
  formData: FormData,
): Promise<ChoreActionState> {
  const membership = await getMembership();
  if (!membership) return signedOutState();

  const parsed = choreIdSchema.safeParse({ choreId: formData.get("choreId") });
  if (!parsed.success) return { error: firstIssueMessage(parsed.error), success: null };

  try {
    const existing = await prisma.chore.findFirst({ where: { id: parsed.data.choreId, householdId: membership.householdId }, select: { createdByUserId: true } });
    if (!existing || !canManageCreatedRecord(membership.userId, existing.createdByUserId)) {
      return { error: "Only the person who created this chore can remove it.", success: null };
    }
    const result = await prisma.chore.deleteMany({
      where: {
        id: parsed.data.choreId,
        householdId: membership.householdId,
        createdByUserId: membership.userId,
      },
    });

    if (result.count === 0) {
      return { error: "This chore is no longer on your household board.", success: null };
    }
  } catch {
    return { error: "We couldn't remove this chore. Please try again.", success: null };
  }

  revalidatePath("/dashboard");
  return { error: null, success: "Chore removed from the board." };
}
