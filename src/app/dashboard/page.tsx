import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DashboardShell } from "./dashboard-shell";
import { CategoryIcon } from "./category-icon";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowUpRight, Wallet, ClipboardList, UsersRound, ReceiptText, CalendarDays, Paperclip } from "lucide-react";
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

async function DashboardContent({ searchParams }: PageProps<"/dashboard">): Promise<ReactNode> {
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
      include: { receipt: { select: { expenseId: true } }, paidBy: { select: { name: true } }, participants: true, dismissals: { where: { userId }, select: { userId: true } },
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

  const owner = membership.role === "OWNER";
  const name = balanceMembers.find(member => member.id === userId)?.name ?? "Member";
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const monthly = expenses.filter(e => e.createdAt.toISOString().startsWith(month));
  const spent = monthly.reduce((sum, item) => sum + item.amountCents, 0);
  const overdue = chores.filter(c => c.dueDate.toISOString().slice(0, 10) < today).length;
  const recent = expenses.filter(e => !e.dismissals.length).slice(0, 4);
  const money = (amount: number) => formatCurrencyFromCents(amount, household.currency);
  const add = <AddExpenseForm members={balanceMembers} currentUserId={userId} currency={household.currency}/>;
  const metrics = [
    { label: "Spent this month", value: money(spent), note: household.monthlyBudgetCents ? Math.round(spent / household.monthlyBudgetCents * 100) + "% of budget" : monthly.length + (monthly.length === 1 ? " purchase" : " purchases"), icon: Wallet, color: "bg-[#dff1e4] text-[#266341]", target: "expenses" },
    { label: "Unsettled total", value: money(openTotalCents), note: unsettledExpenses.length + (unsettledExpenses.length === 1 ? " open expense" : " open expenses"), icon: ReceiptText, color: "bg-[#ffedcf] text-[#995a1b]", target: "expenses" },
    { label: "Active chores", value: chores.length, note: overdue ? overdue + " overdue" : "None overdue", icon: ClipboardList, color: "bg-[#e6eafd] text-[#5059a1]", target: "chores" },
    { label: "Members", value: balanceMembers.length, note: "Manage invites", icon: UsersRound, color: "bg-[#fbe4db] text-[#995137]", target: "settings" },
  ];
  const overview = <>
    <section className="overview-banner relative isolate overflow-hidden rounded-[1.75rem] bg-[#163a30] px-6 py-10 text-white sm:px-12 sm:py-14">
      <Image src={coverDetails[household.cover].image} alt="" fill loading="eager" sizes="(max-width: 1280px) 100vw, 1216px" className="-z-20 object-cover object-[68%_52%]"/>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#092a22]/95 via-[#112f24]/65 to-[#112f24]/15 sm:via-[#112f24]/40 sm:to-transparent"/>
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#e4f6b9]"><CalendarDays size={15}/>{now.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", timeZone:"UTC" })}</p>
      <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-tight tracking-[-.035em] sm:text-7xl">{household.name}</h1>
      <p className="mt-2 text-sm text-white/95 sm:text-base">Welcome back, {name.split(" ")[0]}. {overdue ? `${overdue} household ${overdue === 1 ? "task is" : "tasks are"} overdue.` : "Here’s what’s happening at home."}</p>
      <a href="#spending" className="jump-insights absolute right-7 bottom-7 hidden items-center gap-2 rounded-full border border-white/35 bg-black/30 px-4 py-2.5 text-sm font-medium backdrop-blur-md hover:bg-black/50 md:inline-flex">Spending insights <ArrowDown size={16}/></a>
      <div className="mt-7 flex flex-wrap gap-2.5">{add}<Link href="/dashboard?tab=chores" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-black/25 px-4 py-3 text-sm font-semibold backdrop-blur-md hover:bg-black/40"><ClipboardList size={17}/> Chores</Link></div>
    </section>
    <div className="overview-stats grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {metrics.map(({label, value, note, icon: Icon, color, target}) =>
        <Link key={label} href={"/dashboard?tab="+target} className="group rounded-3xl border border-[#dce5dc] bg-white p-4 shadow-xs transition hover:border-[#8aaa90] sm:p-5">
          <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-semibold text-[#52675e]"><span className={"grid size-9 place-items-center rounded-xl "+color}><Icon size={18}/></span>{label}</div>
          <div className="mt-3 text-xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</div>
          <div className="mt-1 flex items-center justify-between text-xs text-[#586f63]">{note}<ArrowUpRight size={15}/></div>
        </Link>)}
    </div>
    <div id="spending" className="grid scroll-mt-28 gap-5 lg:grid-cols-[1.1fr_1fr]">
      <MonthlySummary expenses={expenses} currency={household.currency} month={month} budget={household.monthlyBudgetCents}/>
    </div>
    <div className="activity-grid grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-semibold tracking-tight">Recent expenses</h2><Link href="/dashboard?tab=expenses" className="flex items-center gap-1 text-sm font-semibold text-[#356447]">View all <ArrowUpRight size={15}/></Link></div>
        {recent.length ? <ul className="mt-3 divide-y divide-[#ebefea]">{recent.map(e =>
          <li key={e.id} className="flex items-center gap-3 py-3">
            <CategoryIcon category={e.category}/>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{e.title}</p><p className="truncate text-xs text-[#567064]">{e.paidBy.name} · {e.createdAt.toLocaleDateString("en-US", { month:"short", day:"numeric", timeZone:"UTC" })}</p></div>
            {e.receipt && <Link prefetch={false} aria-label={"Receipt for "+e.title} href={"/api/receipts/"+e.id} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#edf5ec] p-2"><Paperclip size={15}/></Link>}
            <strong className="text-sm tabular-nums">{money(e.amountCents)}</strong>
          </li>)}</ul> : <div className="mt-5 rounded-2xl bg-[#eff5eb] p-5"><ReceiptText className="mb-4 text-[#42684b]"/><h3 className="font-semibold">Start with your first purchase</h3><p className="mt-1 text-sm text-[#53665a]">Use Add expense above to split a bill or save a receipt.</p></div>}
      </section>
      <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold tracking-tight">Up next</h2>
        <ul className="my-4 divide-y divide-[#ebefea]">{chores.slice(0, 4).map(c => <li key={c.id} className="flex items-center justify-between gap-3 py-3 text-sm"><div><strong>{c.title}</strong><p className="text-[#53665a]">{c.assignedUser.name}</p></div><span className={c.dueDate.toISOString().slice(0,10) < today ? "rounded-full bg-[#fff1e5] px-3 py-1 text-[#9a402c]" : "rounded-full bg-[#edf4e9] px-3 py-1 text-[#305840]"}>{c.dueDate.toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}</span></li>)}</ul>
        {!chores.length && <p className="mb-4 text-sm text-[#53665a]">No chores due. Assign a task or set up a weekly rotation.</p>}
        <Link href="/dashboard?tab=chores" className="inline-flex items-center gap-2 rounded-xl bg-[#e8f0e5] px-4 py-3 text-sm font-semibold">Manage chores <ArrowUpRight size={16}/></Link>
      </section>
    </div>
  </>;
  const ledger = <>
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-serif text-4xl tracking-tight">Expenses</h1>{add}</div>
    <ExpenseLedger expenses={expenses} currentUserId={userId} owner={owner} members={balanceMembers} currency={household.currency}/>
    <NetBalancesCard debts={debts} unsettledCount={unsettledExpenses.length} currentUserId={userId} owner={owner} currency={household.currency} expenses={unsettledExpenses} pendingRequest={requests.find(r => r.status === "PENDING") ?? null}/>
    <SettlementRequestHistory requests={requests} currency={household.currency} members={balanceMembers}/>
    {payments.length > 0 && <SettlementHistory payments={payments} currency={household.currency}/>}
  </>;
  const tasks = <>
    <h1 className="font-serif text-4xl tracking-tight">Chores</h1>
    <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_.75fr]"><ActiveChoresList chores={chores} currentUserId={userId}/><CreateChoreForm members={balanceMembers} currentUserId={userId}/></div>
  </>;
  const settings = <>
    <h1 className="font-serif text-4xl tracking-tight">Household</h1>
    <div className="grid gap-5 md:grid-cols-2">
      <section className="rounded-3xl bg-[#163e31] p-6 text-white"><h2 className="font-semibold">Household invite code</h2><p className="my-2 select-all font-mono text-3xl tracking-[.2em] text-[#d4f08a]">{household.inviteCode}</p><InviteCodeControls owner={owner} code={household.inviteCode}/></section>
      <section className="rounded-3xl border border-[#dce4dd] bg-white p-6"><h2 className="text-xl font-semibold">Members</h2>{householdMembers.map(({user,role}) => <p key={user.id} className="mt-3 flex justify-between gap-2 text-sm">{user.name}{user.id===userId ? " (you)" : ""}<span className="capitalize text-[#53665a]">{role.toLowerCase()}</span></p>)}</section>
    </div>
    {owner && <><DashboardSettings cover={household.cover} budget={household.monthlyBudgetCents} currency={household.currency}/><CurrencySetting currency={household.currency}/></>}
  </>;
  return <DashboardShell tab={(await searchParams).tab} name={name} panels={{ overview, expenses: ledger, chores: tasks, settings }}/>;
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return <Suspense fallback={<DashboardSkeleton />}><DashboardContent {...props} /></Suspense>;
}
