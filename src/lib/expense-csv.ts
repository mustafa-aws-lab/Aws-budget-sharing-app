import { categoryLabels, type ExpenseCategory } from "./expense-categories";
import type { Currency } from "./currency";

type Row = {
  createdAt: Date;
  title: string;
  category: ExpenseCategory;
  paidBy: { name: string };
  amountCents: number;
  isSettled: boolean;
  receipt: unknown;
};

function quote(value: string) {
  // Keep user-entered descriptions and names as text in spreadsheets.
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function expenseCsv(rows: Row[], currency: Currency) {
  return [
    ["Date (UTC)", "Description", "Category", "Paid by", "Amount", "Currency", "Status", "Receipt"],
    ...rows.map(row => [
      row.createdAt.toISOString().slice(0, 10), row.title, categoryLabels[row.category],
      row.paidBy.name, (row.amountCents / 100).toFixed(2), currency,
      row.isSettled ? "Settled" : "Unsettled", row.receipt ? "Yes" : "No",
    ]),
  ].map(row => row.map(quote).join(",")).join("\r\n");
}
