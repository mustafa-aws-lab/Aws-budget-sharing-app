import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import { monthlySpending } from "@/lib/monthly-spending";

export function MonthlySummary({ expenses, currency }: { expenses: { createdAt: Date; amountCents: number }[]; currency: Currency }) {
  const totals = monthlySpending(expenses);
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    const month = date.toISOString().slice(0, 7);
    return {
      month,
      label: date.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      total: totals.find(item => item.month === month)?.amountCents ?? 0,
    };
  });
  const max = Math.max(1, ...months.map(item => item.total));
  return (
    <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
      <h2 className="text-xl font-semibold tracking-tight">Spending trend</h2>
      <p className="mt-1 text-sm text-[#567064]">Household totals over six months</p>
      <div className="mt-6 flex items-end justify-between gap-1">
        {months.map(({ month, label, total }, i) => (
          <div key={month} className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
            <span className="max-w-full text-[10px] font-semibold tabular-nums sm:text-xs">{total ? formatCurrencyFromCents(total, currency) : "—"}</span>
            <div className="flex h-24 w-3/5 max-w-12 items-end overflow-hidden rounded-lg bg-[#f0f4ee]">
              <div className={i === 5 ? "w-full rounded-lg bg-[#255743]" : "w-full rounded-lg bg-[#93ba93]"} style={{ height: total ? Math.max(3,total/max*100)+"%" : 0 }}/>
            </div>
            <span className="text-xs font-medium text-[#53665a]">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
