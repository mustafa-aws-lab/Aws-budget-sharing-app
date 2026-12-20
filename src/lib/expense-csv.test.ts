import { expect, test } from "vitest";
import { expenseCsv } from "./expense-csv";

test("exports exact amounts, quoted text and receipt status without embedding receipts", () => {
  const csv = expenseCsv([{
    createdAt: new Date("2026-01-01T12:00:00Z"), title: 'Bread, "milk"', category: "GROCERIES",
    paidBy: { name: "=1+2" }, amountCents: 123, isSettled: false, receipt: { expenseId: "private" },
  }], "PKR");
  expect(csv.split("\r\n")[1]).toBe(`"2026-01-01","Bread, ""milk""","Groceries","'=1+2","1.23","PKR","Unsettled","Yes"`);
});
