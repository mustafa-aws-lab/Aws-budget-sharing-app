"use server";

import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import { checkRateLimit } from "@/lib/rate-limit";
import type { ActionState } from "@/lib/action-state";

const createHouseholdSchema = z.object({
  name: z.string().trim().min(2, "Household name must be at least 2 characters.").max(80),
});

const joinHouseholdSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .transform((code) => code.toUpperCase())
    .refine((code) => /^[A-Z0-9]{6}$/.test(code), "Enter a valid 6-character invite code."),
});

const inviteAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function createInviteCode() {
  return Array.from({ length: 6 }, () => inviteAlphabet[randomInt(inviteAlphabet.length)]).join("");
}

function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

async function requireSignedInUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

async function redirectIfAlreadyInHousehold(userId: string) {
  const membership = await prisma.householdMember.findFirst({
    where: { userId },
    select: { id: true },
  });

  if (membership) redirect("/dashboard");
}

export async function createHousehold(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireSignedInUserId();
  const parsed = createHouseholdSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter a household name." };

  await redirectIfAlreadyInHousehold(userId);

  let created = false;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await prisma.$transaction(
        async (transaction) => {
          const household = await transaction.household.create({
            data: {
              name: parsed.data.name,
              inviteCode: createInviteCode(),
            },
          });

          await transaction.householdMember.create({
            data: {
              userId,
              householdId: household.id,
              role: "OWNER",
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      created = true;
      break;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        continue;
      }
      return { error: "We couldn't create your household. Please try again." };
    }
  }

  if (!created) return { error: "We couldn't create your household. Please try again." };

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function joinHousehold(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireSignedInUserId();
  const parsed = joinHouseholdSchema.safeParse({ inviteCode: formData.get("inviteCode") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter an invite code." };
  if (!(await checkRateLimit("join", parsed.data.inviteCode))) return { error: "Too many join attempts. Try again in 15 minutes." };

  await redirectIfAlreadyInHousehold(userId);

  const household = await prisma.household.findUnique({
    where: { inviteCode: parsed.data.inviteCode },
    select: { id: true },
  });

  if (!household) return { error: "No household was found for that invite code." };

  try {
    await prisma.$transaction(
      async (transaction) => {
        const membership = await transaction.householdMember.findFirst({
          where: { userId },
          select: { id: true },
        });

        if (membership) return;

        await transaction.householdMember.create({
          data: {
            userId,
            householdId: household.id,
            role: "MEMBER",
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { error: "You already belong to a household." };
    }
    return { error: "We couldn't join that household. Please try again." };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function regenerateInviteCode(): Promise<ActionState> {
  let membership;
  try { membership = await requireHouseholdMember(); }
  catch (error) {
    if (error instanceof AuthGuardError) return { error: "Sign in and join a household first." };
    throw error;
  }
  if (membership.role !== "OWNER") return { error: "Only the household owner can regenerate the invite code." };
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const result = await prisma.household.updateMany({
        where: { id: membership.householdId },
        data: { inviteCode: createInviteCode() },
      });
      if (result.count !== 1) return { error: "Household not found." };
      revalidatePath("/dashboard");
      return { error: null };
    } catch (error) {
      if (isUniqueConstraintError(error)) continue;
      return { error: "We couldn't regenerate the invite code. Please try again." };
    }
  }
  return { error: "We couldn't generate a unique invite code. Please try again." };
}
