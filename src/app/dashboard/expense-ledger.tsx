import { formatCurrencyFromCents } from "@/lib/currency";

export type LedgerExpense = {
  id: string;
  title: string;
  amountCents: number;
  isSettled: boolean;
  createdAt: Date;
  paidBy: {
    name: string;
  };
};

type ExpenseLedgerProps = {
  expenses: LedgerExpense[];
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function ExpenseLedger({ expenses }: ExpenseLedgerProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-zinc-100 px-6 py-5 sm:px-8">
        <p className="text-sm font-semibold text-emerald-800">ACTIVITY</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold text-zinc-950">Expense ledger</h2>
          <p className="text-sm text-zinc-500">Newest entries first</p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-zinc-500 sm:px-8">
          No expenses yet. Add the first one above to start your shared ledger.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-6 py-3 font-semibold sm:px-8">Expense</th>
                <th className="px-6 py-3 font-semibold">Paid by</th>
                <th className="px-6 py-3 text-right font-semibold">Amount</th>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-6 py-3 font-semibold sm:pr-8">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td className="px-6 py-4 font-medium text-zinc-950 sm:px-8">{expense.title}</td>
                  <td className="px-6 py-4 text-zinc-600">{expense.paidBy.name}</td>
                  <td className="px-6 py-4 text-right font-semibold tabular-nums text-zinc-950">
                    {formatCurrencyFromCents(expense.amountCents)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-zinc-600">
                    {dateFormatter.format(expense.createdAt)}
                  </td>
                  <td className="px-6 py-4 sm:pr-8">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        expense.isSettled
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {expense.isSettled ? "Settled" : "Unsettled"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
