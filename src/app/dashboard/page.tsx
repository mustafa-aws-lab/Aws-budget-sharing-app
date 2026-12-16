import { redirect } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import { calculateNetBalances } from "@/lib/balances";
import { prisma } from "@/lib/prisma";
import { AddExpenseForm } from "@/app/dashboard/add-expense-form";
import { ExpenseLedger } from "@/app/dashboard/expense-ledger";
import { NetBalancesCard } from "@/app/dashboard/net-balances-card";
import { ActiveChoresList } from "@/app/dashboard/active-chores-list";
import { CreateChoreForm } from "@/app/dashboard/create-chore-form";

async function getDashboardContext() {
  try {
    return await requireHouseholdMember();
  } catch (error) {
    if (error instanceof AuthGuardError) {
      if (error.code === "UNAUTHENTICATED") redirect("/login");
      redirect("/onboarding");
    }
    throw error;
  }
}

export default async function DashboardPage() {
  const { household, membership, householdId, userId } = await getDashboardContext();
  const [householdMembers, expenses, chores] = await Promise.all([
    prisma.householdMember.findMany({
      where: { householdId },
      orderBy: { joinedAt: "asc" },
      select: {
        role: true,
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.expense.findMany({
      where: { householdId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { paidBy: { select: { name: true } } },
    }),
    prisma.chore.findMany({
      where: { householdId, isCompleted: false },
      orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
      include: { assignedUser: { select: { name: true } } },
    }),
  ]);

  const balanceMembers = householdMembers.map(({ user }) => user);
  const unsettledExpenses = expenses.filter((expense) => !expense.isSettled);
  const debts = calculateNetBalances(
    balanceMembers,
    unsettledExpenses.map(({ amountCents, paidByUserId }) => ({ amountCents, paidByUserId })),
  );

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-wide text-emerald-800">HOMEFOLIO</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
              {household.name}
            </h1>
          </div>
          <form action={signOutAction}>
            <button className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100">
              Sign out
            </button>
          </form>
        </header>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <NetBalancesCard debts={debts} unsettledCount={unsettledExpenses.length} />
          <AddExpenseForm members={balanceMembers} currentUserId={userId} />
        </section>

        <section className="mt-6">
          <ExpenseLedger expenses={expenses} />
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-sm font-semibold text-emerald-800">SHARED RESPONSIBILITIES</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">Chores</h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <ActiveChoresList chores={chores} />
            <CreateChoreForm members={balanceMembers} currentUserId={userId} />
          </div>
        </section>

        <aside className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-sm">
          <p className="text-zinc-600">
            Your role in <span className="font-semibold text-zinc-900">{household.name}</span>: {membership.role}
          </p>
          <p className="text-zinc-600">
            Invite code <span className="ml-2 font-mono font-semibold tracking-widest text-emerald-800">{household.inviteCode}</span>
          </p>
        </aside>
      </div>
    </main>
  );
}
