import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function getHouseholdRoute(userId: string) {
  const membership = await prisma.householdMember.findFirst({
    where: { userId },
    select: { id: true },
    orderBy: { joinedAt: "asc" },
  });

  return membership ? "/dashboard" : "/onboarding";
}

export async function redirectAuthenticatedUser(userId: string) {
  redirect(await getHouseholdRoute(userId));
}
