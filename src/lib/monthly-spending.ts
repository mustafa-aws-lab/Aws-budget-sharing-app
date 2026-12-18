export function monthlySpending(expenses: readonly { createdAt: Date; amountCents: number }[]) {
  const months = new Map<string, { month: string; amountCents: number; count: number }>();
  for (const expense of expenses) {
    const month = expense.createdAt.toISOString().slice(0, 7);
    const entry = months.get(month) ?? { month, amountCents: 0, count: 0 };
    entry.amountCents += expense.amountCents;
    entry.count++;
    months.set(month, entry);
  }
  return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
}
