import { categoryColors, categoryLabels, expenseCategories, type ExpenseCategory } from "@/lib/expense-categories";
import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import { ChartNoAxesCombined, Wallet } from "lucide-react";

export function SpendingInsights({ expenses, budget, currency }: { expenses: { createdAt: Date; amountCents: number; category: ExpenseCategory }[]; budget: number | null; currency: Currency }) {
  const month = new Date().toISOString().slice(0, 7);
  const current = expenses.filter((expense) => expense.createdAt.toISOString().slice(0, 7) === month);
  const total = current.reduce((sum, expense) => sum + expense.amountCents, 0);
  const breakdown = expenseCategories.map((category) => ({ category, amount: current.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amountCents, 0) }))
    .filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount);
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date());
  return <section className="rounded-[1.75rem] border border-[#dce4dd] bg-white p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#53665a]">{monthLabel}</p><h3 className="mt-1 flex items-center gap-2 text-xl font-semibold text-[#1b3427]"><ChartNoAxesCombined size={20}/> Spending insights</h3></div><p className="text-2xl font-semibold text-[#214b38]">{formatCurrencyFromCents(total, currency)}</p></div>
    {budget !== null && <div className="mt-5 rounded-2xl bg-[#edf4e8] p-4"><p className="flex items-center gap-2 font-semibold text-[#315f49]"><Wallet size={17}/> Monthly budget</p>
      <progress aria-label="Monthly budget used" max={budget} value={Math.min(total, budget)} className="mt-3 h-3 w-full accent-[#527d54]"/>
      <p className="mt-1 text-sm text-[#42564a]">{formatCurrencyFromCents(total, currency)} of {formatCurrencyFromCents(budget, currency)} · {total > budget ? `${formatCurrencyFromCents(total - budget, currency)} over budget` : `${formatCurrencyFromCents(budget - total, currency)} remaining`}</p>
    </div>}
    {!breakdown.length ? <p className="mt-5 text-[#53665a]">No expenses this month yet. Your category breakdown will appear here.</p> : <ul className="mt-5 space-y-3">{breakdown.map(({ category, amount }) => <li key={category}>
      <div className="flex justify-between gap-3 text-sm"><span className="font-semibold text-[#344b3f]">{categoryLabels[category]}</span><span className="text-[#53665a]">{formatCurrencyFromCents(amount, currency)} · {Math.round(amount / total * 100)}%</span></div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#edf0e9]"><div className="h-full rounded-full" style={{ width: `${amount / total * 100}%`, backgroundColor: categoryColors[category] }}/></div>
    </li>)}</ul>}
  </section>;
}
