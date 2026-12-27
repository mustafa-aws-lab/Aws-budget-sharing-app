import type { Currency } from "@/lib/currency";
import { monthlySpending } from "@/lib/monthly-spending";
import { expenseCategories, type ExpenseCategory } from "@/lib/expense-categories";
import { SpendingInsights } from "./spending-insights";

type Expense = { createdAt: Date; amountCents: number; category: ExpenseCategory };

export function MonthlySummary({
  expenses,
  currency,
  month,
  budget,
}: {
  expenses: Expense[];
  currency: Currency;
  month: string;
  budget: number | null;
}) {
  const totals = monthlySpending(expenses);
  const now = new Date(month + "-01T00:00:00Z");
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    const key = date.toISOString().slice(0, 7);
    const summary = totals.find((item) => item.month === key);
    const amounts = new Map<ExpenseCategory, number>();
    for (const expense of expenses) {
      if (!expense.createdAt.toISOString().startsWith(key)) continue;
      amounts.set(expense.category, (amounts.get(expense.category) ?? 0) + expense.amountCents);
    }
    return {
      key,
      label: date.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
      total: summary?.amountCents ?? 0,
      count: summary?.count ?? 0,
      categories: expenseCategories
        .map((category) => ({ category, amount: amounts.get(category) ?? 0 }))
        .filter((item) => item.amount > 0)
        .sort((a, b) => b.amount - a.amount),
    };
  });
  return <SpendingInsights key={month} months={months} budget={budget} currency={currency} />;
}
