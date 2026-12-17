import { formatCurrencyFromCents } from "@/lib/currency";
import { ReceiptText } from "lucide-react";
import { DeleteExpenseButton } from "@/app/dashboard/delete-expense-button";

export type LedgerExpense = {
  id: string;
  title: string;
  amountCents: number;
  isSettled: boolean;
  createdAt: Date;
  paidBy: {
    name: string;
  };
  createdByUserId: string;
};

type ExpenseLedgerProps = {
  expenses: LedgerExpense[];
  currentUserId: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function ExpenseLedger({ expenses, currentUserId }: ExpenseLedgerProps) {
  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-[#e7e9e1] bg-white shadow-[0_15px_45px_-35px_rgba(18,57,39,.36)]">
      <div className="border-b border-[#edf0e9] px-6 py-5 sm:px-8">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#84947e]"><ReceiptText size={14}/> RECENT ACTIVITY</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-[-.025em] text-[#1b3427]">Expense ledger</h2>
          <p className="text-xs text-[#8a968e]">Newest entries first</p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-[#829087] sm:px-8">
          No expenses yet. Add the first one above to start your shared ledger.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#f8f9f6] text-[10px] uppercase tracking-[.14em] text-[#86938a]">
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
                <tr key={expense.id} className="transition hover:bg-[#fbfcf9]">
                  <td className="px-6 py-4 font-semibold text-[#273d30] sm:px-8">{expense.title}</td>
                  <td className="px-6 py-4 text-[#748078]">{expense.paidBy.name}</td>
                  <td className="px-6 py-4 text-right font-semibold tabular-nums text-[#273d30]">
                    {formatCurrencyFromCents(expense.amountCents)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-[#748078]">
                    {dateFormatter.format(expense.createdAt)}
                  </td>
                  <td className="px-6 py-4 sm:pr-8">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        expense.isSettled
                          ? "bg-[#eaf3e7] text-[#52764e]"
                          : "bg-[#fff2dc] text-[#9a672c]"
                      }`}
                    >
                      {expense.isSettled ? "Settled" : "Unsettled"}
                    </span>
                    {expense.createdByUserId === currentUserId && <div className="mt-1"><DeleteExpenseButton id={expense.id}/></div>}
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
