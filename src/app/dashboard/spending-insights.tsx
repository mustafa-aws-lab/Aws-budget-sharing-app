"use client";

import { useId, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChartSpline } from "lucide-react";
import { categoryColors, categoryLabels, type ExpenseCategory } from "@/lib/expense-categories";
import { formatCurrencyFromCents, type Currency } from "@/lib/currency";

type Month = {
  key: string;
  label: string;
  total: number;
  count: number;
  categories: { category: ExpenseCategory; amount: number }[];
};

export function SpendingInsights({
  months,
  budget,
  currency,
}: {
  months: Month[];
  budget: number | null;
  currency: Currency;
}) {
  const gradient = useId();
  const [selected, select] = useState(months.length - 1);
  const current = months[selected];
  const previous = months[selected - 1]?.total;
  const money = (cents: number) => formatCurrencyFromCents(cents, currency);
  const max = Math.max(...months.map((m) => m.total), 1);
  const y = months.map((m) => 124 - (108 * m.total) / max);
  // Horizontal tangents keep each curve between its two actual monthly totals.
  const path = y
    .map((height, i) =>
      i ? `C${i * 100 - 50} ${y[i - 1]} ${i * 100 - 50} ${height} ${i * 100} ${height}` : `M0 ${height}`,
    )
    .join(" ");
  const change = previous ? ((current.total - previous) / previous) * 100 : null;
  const Direction = change !== null && change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <>
      <section className="trend-card flex min-w-0 flex-col rounded-3xl p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <ChartSpline size={20} className="text-[#d4f08a]" />
            Spending trend
          </h2>
          <span className="text-xs text-[#c8ded3]">Last 6 months</span>
        </div>
        <div className="mt-5" aria-live="polite" aria-atomic="true">
          <div className="flex flex-wrap items-center gap-3">
            <strong className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
              {money(current.total)}
            </strong>
            {change !== null && (
              <span
                className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-xs"
                title="Compared with the previous month"
              >
                {change !== 0 && <Direction size={14} />}
                <span className="sr-only">{change > 0 ? "Up" : change < 0 ? "Down" : "Unchanged"}</span>
                {Math.abs(change).toFixed(1)}% vs {months[selected - 1].label.slice(0, 3)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#c8ded3]">
            {current.label} · {current.count} {current.count === 1 ? "expense" : "expenses"}
          </p>
        </div>
        <div className="mt-auto pt-5">
          <div
            data-chart="trend"
            className="relative flex h-44"
            role="group"
            aria-label="Select a month to see spending by category"
          >
            <svg
              className="pointer-events-none absolute h-[136px]"
              style={{ left: "8.333%", width: "83.334%" }}
              viewBox="0 0 500 136"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#cfef89" stopOpacity=".38" />
                  <stop offset="1" stopColor="#cfef89" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[16, 52, 88, 124].map((v) => (
                <path key={v} d={`M0 ${v}H500`} stroke="#fff" strokeOpacity=".15" strokeDasharray="4 6" />
              ))}
              <g className="trend-line">
                <path d={path + " L500 136 H0 Z"} fill={`url(#${gradient})`} />
                <path
                  d={path}
                  stroke="#d4f08a"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                />
              </g>
            </svg>
            {months.map((m, i) => (
              <button
                key={m.key}
                type="button"
                aria-label={m.label + ", " + money(m.total)}
                aria-pressed={selected === i}
                onClick={() => select(i)}
                className="month-button relative flex min-w-0 flex-1 items-end justify-center rounded-xl pb-1 text-xs font-semibold text-[#c9ded5]"
              >
                <span className="month-point" style={{ top: y[i] }} />
                <span className="month-label rounded-full px-2 py-1">{m.label.slice(0, 3)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Spending by category</h2>
          <span className="text-sm text-[#53665a]">{current.label}</span>
        </div>
        <div data-chart="categories" className="mt-6">
          {current.total ? (
            <div key={current.key} className="flex flex-wrap items-center justify-center gap-5">
              <div className="relative grid size-36 shrink-0 place-items-center">
                <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
                  {current.categories.map(({ category, amount }, i) => {
                    const offset =
                      (current.categories.slice(0, i).reduce((sum, item) => sum + item.amount, 0) /
                        current.total) *
                      100;
                    const share = (amount / current.total) * 100;
                    const gap = current.categories.length > 1 ? Math.min(0.75, share * 0.18) : 0;
                    return (
                      <circle
                        className="category-arc"
                        key={category}
                        cx="60"
                        cy="60"
                        r="51"
                        pathLength="100"
                        fill="none"
                        strokeWidth="12"
                        stroke={categoryColors[category]}
                        strokeDasharray={`${share - gap} 100`}
                        strokeDashoffset={-offset}
                      />
                    );
                  })}
                </svg>
                <div className="max-w-24 text-center">
                  <p className="text-xs text-[#53665a]">Total</p>
                  <strong className="text-sm tabular-nums">{money(current.total)}</strong>
                </div>
              </div>
              <ul className="min-w-[165px] flex-1 space-y-3 text-sm">
                {current.categories.map(({ category, amount }) => (
                  <li key={category} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: categoryColors[category] }}
                      />
                      {categoryLabels[category]}
                    </span>
                    <span className="text-right font-semibold tabular-nums">
                      {money(amount)}{" "}
                      <span className="inline-block min-w-9 text-xs font-normal text-[#53665a]">
                        {Math.round((100 * amount) / current.total)}%
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="rounded-2xl bg-[#f2f6ee] p-5 text-sm text-[#53665a]">
              No expenses recorded for {current.label}.
            </p>
          )}
          {budget !== null && selected === months.length - 1 && (
            <div className="mt-6 border-t border-[#e5ece3] pt-4">
              <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
                <span>Monthly budget</span>
                <span>{money(budget)}</span>
              </div>
              <progress
                aria-label="Monthly budget used"
                max={budget}
                value={Math.min(budget, current.total)}
                className="mt-3 block h-2.5 w-full"
              />
              <p className="mt-2 text-xs text-[#53665a]">
                {money(Math.abs(budget - current.total))}{" "}
                {current.total > budget ? "over budget" : "remaining"}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
