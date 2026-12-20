import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowUpRight, Check, CircleDollarSign, ClipboardList, House, Sparkles, UsersRound } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { AuthGuardError, requireHouseholdMember } from "@/lib/auth-guard";
import { calculateNetBalances } from "@/lib/balances";
import { formatCurrencyFromCents } from "@/lib/currency";
import { prisma } from "@/lib/prisma";
import { AddExpenseForm } from "@/app/dashboard/add-expense-form";
import { ExpenseLedger } from "@/app/dashboard/expense-ledger";
import { NetBalancesCard } from "@/app/dashboard/net-balances-card";
import { ActiveChoresList } from "@/app/dashboard/active-chores-list";
import { SettlementRequestHistory } from "@/app/dashboard/settlement-request-history";
import { SettlementHistory } from "@/app/dashboard/settlement-history";
import { InviteCodeControls } from "@/app/dashboard/invite-code-controls";
import { CreateChoreForm } from "@/app/dashboard/create-chore-form";
import { CurrencySetting } from "@/app/dashboard/currency-setting";
import { MonthlySummary } from "@/app/dashboard/monthly-summary";
import { SpendingInsights } from "@/app/dashboard/spending-insights";
import { DashboardSettings } from "@/app/dashboard/dashboard-settings";
import { coverDetails } from "@/lib/household-covers";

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

function DashboardSkeleton() {
  return <main className="min-h-screen bg-[#f6f5ef] p-4 sm:p-8"><div className="mx-auto max-w-7xl"><div className="h-16 animate-pulse rounded-2xl bg-white" /><div className="mt-8 h-64 animate-pulse rounded-[2rem] bg-[#dce7d8]" /><div className="mt-6 grid gap-5 md:grid-cols-3"><div className="h-36 animate-pulse rounded-3xl bg-white"/><div className="h-36 animate-pulse rounded-3xl bg-white"/><div className="h-36 animate-pulse rounded-3xl bg-white"/></div></div></main>;
}

async function DashboardContent(): Promise<ReactNode> {
  const { household, membership, householdId, userId } = await getDashboardContext();
  const [householdMembers, expenses, chores, payments, requests] = await Promise.all([
    prisma.householdMember.findMany({
      where: { householdId },
      orderBy: [{ joinedAt: "asc" }, { userId: "asc" }],
      select: { role: true, user: { select: { id: true, name: true } } },
    }),
    prisma.expense.findMany({
      where: { householdId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { paidBy: { select: { name: true } }, participants: true, dismissals: { where: { userId }, select: { userId: true } },
        settlementLinks: { where: { request: { status: "APPROVED" } }, include: { request: { include: { decidedBy: { select: { name: true } } } } } } },
    }),
    prisma.chore.findMany({
      where: { householdId, isCompleted: false },
      orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
      include: { assignedUser: { select: { name: true } } },
    }),
    prisma.payment.findMany({
      where: { householdId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { fromUser: { select: { name: true } }, toUser: { select: { name: true } }, recordedBy: { select: { name: true } }, settlementLinks: { include: { request: { select: { status: true } } } } },
    }),
    prisma.settlementRequest.findMany({
      where: { householdId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: { requestedBy: { select: { name: true } }, decidedBy: { select: { name: true } }, expenses: true,
        acknowledgements: { include: { user: { select: { name: true } } } },
        dismissals: { where: { userId }, select: { userId: true } } },
    }),
  ]);

  const balanceMembers = householdMembers.map(({ user }) => user);
  const unsettledExpenses = expenses.filter((expense) => !expense.isSettled);
  const debts = calculateNetBalances(
    balanceMembers,
    unsettledExpenses.map(({ amountCents, paidByUserId, participants }) => ({ amountCents, paidByUserId, participants })),
    payments.filter((payment) => !payment.settlementLinks.some((link) => link.request.status === "APPROVED"))
      .map(({ amountCents, fromUserId, toUserId }) => ({ amountCents, fromUserId, toUserId })),
  );
  const openTotalCents = unsettledExpenses.reduce((total, expense) => total + expense.amountCents, 0);

  return (
    <main className="min-h-screen bg-[#f6f5ef] pb-16 text-[#172a22]">
      <header className="sticky top-0 z-20 border-b border-[#e8e9e0] bg-[#f8f7f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <Link href="/dashboard" className="inline-flex items-center gap-2.5 text-xs font-black tracking-[.15em] text-[#244d38]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#214b38] text-[#d4f08a]"><House size={17}/></span> HOMEFOLIO</Link>
          <nav className="hidden items-center gap-1 md:flex">
            <a href="#overview" className="rounded-full px-4 py-2 text-sm font-medium text-[#617267] transition hover:bg-white hover:text-[#244d38]">Overview</a>
            <a href="#expenses" className="rounded-full px-4 py-2 text-sm font-medium text-[#617267] transition hover:bg-white hover:text-[#244d38]">Expenses</a>
            <a href="#chores" className="rounded-full px-4 py-2 text-sm font-medium text-[#617267] transition hover:bg-white hover:text-[#244d38]">Chores</a>
          </nav>
          <form action={signOutAction}><button className="rounded-full border border-[#dce3dc] bg-white px-4 py-2 text-xs font-semibold text-[#4f6558] transition hover:border-[#9fb7a5] hover:text-[#214b38]">Sign out</button></form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <section id="overview" className="relative mt-6 overflow-hidden rounded-[2rem] bg-[#173d30] px-6 py-8 text-white shadow-[0_22px_60px_-35px_rgba(18,57,39,.55)] sm:mt-8 sm:px-10 sm:py-11 lg:px-14">
          <div className="absolute -right-16 -top-36 h-[25rem] w-[25rem] rounded-full border border-white/10"/><div className="absolute -right-2 -top-20 h-[20rem] w-[20rem] rounded-full border border-white/10"/>
          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-xs font-semibold text-[#d4f08a]"><Sparkles size={14}/> YOUR HOME, IN GOOD ORDER</p>
              <h1 className="mt-5 text-4xl font-semibold tracking-[-.045em] sm:text-5xl">{household.name}<span className="text-[#d4f08a]">.</span></h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">Your shared home at a glance. A little clarity goes a long way.</p>
              <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3">
                <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white/50">Household invite code</p><p className="mt-1 font-mono text-lg font-bold tracking-[.25em] text-[#d4f08a]">{household.inviteCode}</p></div>
                <span className="h-9 w-px bg-white/15"/><div><p className="max-w-28 text-xs leading-4 text-white/55">Share it with someone at home</p><InviteCodeControls owner={membership.role === "OWNER"}/></div>
              </div>
              <div className="mt-5"><a href="#expenses" className="group inline-flex items-center gap-2 rounded-full bg-[#d4f08a] px-5 py-3 text-sm font-bold text-[#173d30] transition hover:bg-[#e1f7a8]">See shared expenses <ArrowDown size={16} className="transition group-hover:translate-y-0.5"/></a></div>
            </div>
            <div className="w-full overflow-hidden rounded-[1.5rem] border border-white/15 shadow-[0_20px_50px_-25px_rgba(0,0,0,.5)] lg:w-[40%] lg:shrink-0">
              <Image src={coverDetails[household.cover].image} alt={`${coverDetails[household.cover].label} illustration`} width={600} height={360} priority className="h-auto w-full"/>
            </div>
          </div>
        </section>

        <section className="mt-5 grid gap-4 sm:grid-cols-3">
          <article className="flex items-center gap-4 rounded-3xl border border-[#e7e9e1] bg-white p-5 shadow-[0_12px_35px_-30px_rgba(18,57,39,.4)]"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8efdf] text-[#4c754f]"><CircleDollarSign size={22}/></span><div><p className="text-sm font-semibold text-[#53665a]">Unsettled spending</p><p className="mt-1 text-2xl font-semibold tracking-tight">{formatCurrencyFromCents(openTotalCents, household.currency)}</p></div></article>
          <article className="flex items-center gap-4 rounded-3xl border border-[#e7e9e1] bg-white p-5 shadow-[0_12px_35px_-30px_rgba(18,57,39,.4)]"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0dc] text-[#b67736]"><ClipboardList size={21}/></span><div><p className="text-xs font-semibold text-[#53665a]">Open household chores</p><p className="mt-1 text-2xl font-semibold tracking-tight">{chores.length}<span className="ml-1 text-sm font-medium text-[#53665a]">tasks</span></p></div></article>
          <article className="flex items-center gap-4 rounded-3xl border border-[#e7e9e1] bg-white p-5 shadow-[0_12px_35px_-30px_rgba(18,57,39,.4)]"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf0f9] text-[#6472a2]"><UsersRound size={21}/></span><div><p className="text-xs font-semibold text-[#53665a]">In your household</p><p className="mt-1 text-2xl font-semibold tracking-tight">{householdMembers.length}<span className="ml-1 text-sm font-medium text-[#53665a]">members</span></p></div></article>
        </section>

        <section id="expenses" className="scroll-mt-24 pt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#53665a]">MONEY, MADE SIMPLE</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em]">Shared expenses</h2></div><span className="inline-flex items-center gap-1 text-xs font-medium text-[#53665a]">Everyone stays in the loop <ArrowUpRight size={14}/></span></div>
          <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_.95fr]"><NetBalancesCard debts={debts} unsettledCount={unsettledExpenses.length} currentUserId={userId} owner={membership.role === "OWNER"} currency={household.currency} expenses={unsettledExpenses} pendingRequest={requests.find((request) => request.status === "PENDING") ?? null}/><AddExpenseForm members={balanceMembers} currentUserId={userId} currency={household.currency}/></div>
          <div className="mt-5"><SettlementRequestHistory requests={requests} currency={household.currency} members={balanceMembers}/></div>
          {payments.length > 0 && <div className="mt-5"><SettlementHistory payments={payments} currency={household.currency}/></div>}
          <div className="mt-5"><ExpenseLedger expenses={expenses} currentUserId={userId} owner={membership.role === "OWNER"} members={balanceMembers} currency={household.currency}/></div>
          <div className="mt-5"><MonthlySummary expenses={expenses} currency={household.currency}/></div>
          <div className="mt-5"><SpendingInsights expenses={expenses} budget={household.monthlyBudgetCents} currency={household.currency}/></div>
          {membership.role === "OWNER" && <div className="mt-5"><DashboardSettings cover={household.cover} budget={household.monthlyBudgetCents} currency={household.currency}/></div>}
          {membership.role === "OWNER" && <div className="mt-5"><CurrencySetting currency={household.currency}/></div>}
        </section>

        <section id="chores" className="scroll-mt-24 pt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#a48662]">LITTLE THINGS, SHARED</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em]">The household rhythm</h2></div><span className="inline-flex items-center gap-2 rounded-full bg-[#e8efdf] px-3 py-1.5 text-xs font-semibold text-[#55745a]"><Check size={14}/> One task at a time</span></div>
          <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_.75fr]"><ActiveChoresList chores={chores} currentUserId={userId}/><CreateChoreForm members={balanceMembers} currentUserId={userId}/></div>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#e4e7df] pt-5 text-xs text-[#53665a]"><p>{household.name} · Your role: <span className="font-semibold text-[#51685a]">{membership.role.toLowerCase()}</span></p><p>Made for a little more together.</p></footer>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return <Suspense fallback={<DashboardSkeleton />}><DashboardContent /></Suspense>;
}
