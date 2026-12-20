"use client";
import { useState } from "react";
import { expenseCsv } from "@/lib/expense-csv";
import { Download, ReceiptText } from "lucide-react";
import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import type { BalanceMember } from "@/lib/balances";
import { DeleteExpenseButton } from "@/app/dashboard/delete-expense-button";
import { ExpenseEditor } from "@/app/dashboard/expense-editor";
import { SettledExpenseVisibilityButton } from "@/app/dashboard/settled-expense-visibility";
import { CategoryIcon } from "@/app/dashboard/category-icon";
import { expenseCategories, categoryLabels, type ExpenseCategory } from "@/lib/expense-categories";

export type LedgerExpense = { id: string; receipt: { expenseId: string } | null; title: string; amountCents: number; isSettled: boolean; createdAt: Date;
  paidByUserId: string; createdByUserId: string; category: ExpenseCategory; paidBy: { name: string }; participants: { userId: string }[];
  dismissals: { userId: string }[]; settlementLinks: { request: { decidedAt: Date | null; decidedBy: { name: string } | null } }[] };
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
type Filter = "all" | "open" | "settled";

export function ExpenseLedger({ expenses, currentUserId, owner, members, currency }: {
  expenses: LedgerExpense[]; currentUserId: string; owner: boolean; members: BalanceMember[]; currency: Currency;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [withReceipt, setWithReceipt] = useState(false);
  const [payer, setPayer] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(20);
  const [showRemoved, setShowRemoved] = useState(false);
  const removedCount = expenses.filter((item) => item.dismissals.length > 0).length;
  const filtered = expenses.filter((item) => (showRemoved || !item.dismissals.length) && (filter === "all" || item.isSettled === (filter === "settled")) &&
    (!withReceipt || item.receipt) && (!payer || item.paidByUserId === payer) && (!category || item.category === category) && item.title.toLowerCase().includes(search.trim().toLowerCase()));
  function download() {
    const file = new Blob(["\uFEFF", expenseCsv(filtered, currency)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "homefolio-expenses.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  function reset() { setLimit(20); }
  return <section className="overflow-hidden rounded-[1.75rem] border border-[#dce4dd] bg-white shadow-sm">
    <header className="border-b border-[#e4e9e1] px-5 py-5 sm:px-8">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-[#536b58]"><ReceiptText size={15}/> Recent activity</p>
      <h2 className="mt-1 text-2xl font-semibold text-[#1b3427]">Expense ledger</h2>
      {removedCount > 0 && <button type="button" aria-pressed={showRemoved} onClick={() => { setShowRemoved(!showRemoved); reset(); }} className="mt-2 text-sm font-semibold text-[#315f49] underline">{showRemoved ? "Hide removed expenses" : `Show removed expenses (${removedCount})`}</button>}
      <div className="mt-4 flex flex-wrap gap-3">
        <div className="flex rounded-xl bg-[#eef2e9] p-1" aria-label="Expense status">{([['all', 'All'], ['open', 'Unsettled'], ['settled', 'Settled']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); reset(); }} className={`rounded-lg px-3 py-2 text-sm font-semibold ${filter === value ? "bg-white text-[#214b38] shadow-sm" : "text-[#53665a]"}`}>{label}</button>)}</div>
        <label className="sr-only" htmlFor="ledger-payer">Filter by payer</label><select id="ledger-payer" value={payer} onChange={(event) => { setPayer(event.target.value); reset(); }} className="min-w-0 rounded-xl border border-[#cbd8ce] bg-white px-3 py-2 text-sm"><option value="">All payers</option>{members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select>
        <label className="sr-only" htmlFor="ledger-category">Filter by category</label><select id="ledger-category" value={category} onChange={(event) => { setCategory(event.target.value); reset(); }} className="min-w-0 rounded-xl border border-[#cbd8ce] bg-white px-3 py-2 text-sm"><option value="">All categories</option>{expenseCategories.map((item) => <option key={item} value={item}>{categoryLabels[item]}</option>)}</select>
        <label className="sr-only" htmlFor="ledger-search">Search expenses</label><input id="ledger-search" type="search" placeholder="Search expenses" value={search} onChange={(event) => { setSearch(event.target.value); reset(); }} className="min-w-0 flex-1 rounded-xl border border-[#cbd8ce] px-3 py-2 text-sm"/>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[#245640]" checked={withReceipt} onChange={event => { setWithReceipt(event.target.checked); reset(); }}/> With receipts only</label>
        <span className="font-semibold">{filtered.length} {filtered.length === 1 ? "result" : "results"} · {formatCurrencyFromCents(filtered.reduce((sum, e) => sum + e.amountCents, 0), currency)}</span>
        <button type="button" disabled={!filtered.length} onClick={download} className="flex items-center gap-2 font-semibold text-[#285a41] disabled:opacity-50"><Download size={16}/> Export CSV</button>
      </div>
    </header>
    {!filtered.length ? <p className="px-5 py-10 text-center text-base text-[#53665a]">{expenses.length ? "No expenses match these filters." : "No expenses yet. Add your first shared expense above."}</p> :
      <ul className="space-y-3 p-4 sm:space-y-0 sm:divide-y sm:divide-[#e4e9e1] sm:p-0">{filtered.slice(0, limit).map((expense) => {
        const decision = expense.settlementLinks.find((link) => link.request.decidedAt && link.request.decidedBy);
        const editable = !expense.isSettled && (owner || expense.createdByUserId === currentUserId);
        return <li key={expense.id} className="rounded-2xl border border-[#dce4dd] p-4 sm:rounded-none sm:border-0 sm:px-8 sm:py-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3"><CategoryIcon category={expense.category}/><div><h3 className="text-lg font-semibold text-[#1b3427]">{expense.title}</h3><p className="mt-1 text-sm text-[#53665a]">{categoryLabels[expense.category]} · Paid by {expense.paidBy.name} · {date.format(expense.createdAt)}</p></div></div>
            <div className="text-right"><p className="text-lg font-semibold text-[#1b3427]">{formatCurrencyFromCents(expense.amountCents, currency)}</p><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${expense.isSettled ? "bg-[#e3f0dc] text-[#36583b]" : "bg-[#fff0d5] text-[#805019]"}`}>{expense.isSettled ? "Settled" : "Unsettled"}</span></div>
          </div>
          {expense.receipt && <a className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#edf4e9] px-3 py-2 text-sm font-semibold text-[#21513d]" href={`/api/receipts/${expense.id}`} target="_blank" rel="noopener noreferrer"><ReceiptText size={16}/> View receipt</a>}
          {expense.isSettled && decision?.request.decidedAt && <p className="mt-2 text-sm text-[#53665a]">Settled by {decision.request.decidedBy?.name} on {date.format(decision.request.decidedAt)}</p>}
          {expense.isSettled && <div className="mt-2"><SettledExpenseVisibilityButton id={expense.id} hidden={expense.dismissals.length > 0}/></div>}
          {editable && <div className="mt-2 flex flex-wrap items-start gap-4"><ExpenseEditor expense={expense} members={members} currency={currency}/><DeleteExpenseButton id={expense.id}/></div>}
        </li>;
      })}</ul>}
    {filtered.length > limit && <div className="border-t border-[#e4e9e1] p-4 text-center"><button type="button" onClick={() => setLimit(limit + 20)} className="rounded-xl border border-[#cbd8ce] px-5 py-2.5 text-sm font-semibold text-[#214b38]">Load more</button></div>}
  </section>;
}
