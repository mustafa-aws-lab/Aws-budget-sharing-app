import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import { monthlySpending } from "@/lib/monthly-spending";
import { CalendarDays } from "lucide-react";

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export function MonthlySummary({ expenses, currency }: { expenses: { createdAt: Date; amountCents: number }[]; currency: Currency }) {
  const months = monthlySpending(expenses).slice(0, 6);
  return <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
    <h3 className="flex items-center gap-2 text-xl font-semibold text-[#1b3427]"><CalendarDays size={20}/> Monthly spending</h3>
    {!months.length ? <p className="mt-2 text-[#53665a]">Monthly totals will appear after your first expense.</p> : <ul className="mt-3 divide-y divide-[#e4e9e1]">{months.map((month) => <li key={month.month} className="flex flex-wrap justify-between gap-2 py-3">
      <span><strong>{monthName.format(new Date(`${month.month}-01T00:00:00Z`))}</strong><span className="ml-2 text-sm text-[#53665a]">{month.count} expense{month.count === 1 ? "" : "s"}</span></span>
      <strong className="text-[#315f49]">{formatCurrencyFromCents(month.amountCents, currency)}</strong>
    </li>)}</ul>}
  </section>;
}
