import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type AuthGuardErrorCode = "UNAUTHENTICATED" | "HOUSEHOLD_MEMBERSHIP_REQUIRED";

export class AuthGuardError extends Error {
  readonly status: 401 | 403;

  constructor(
    readonly code: AuthGuardErrorCode,
    message: string,
    status: 401 | 403,
  ) {
    super(message);
    this.name = "AuthGuardError";
    this.status = status;
  }
}

export async function requireHouseholdMember() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    throw new AuthGuardError("UNAUTHENTICATED", "Sign in to continue.", 401);
  }

  const membership = await prisma.householdMember.findFirst({
    where: { userId },
    include: { household: true },
    orderBy: { joinedAt: "asc" },
  });

  if (!membership) {
    throw new AuthGuardError(
      "HOUSEHOLD_MEMBERSHIP_REQUIRED",
      "Join or create a household to continue.",
      403,
    );
  }

  return {
    userId,
    membership,
    household: membership.household,
    householdId: membership.householdId,
    role: membership.role,
  };
}
