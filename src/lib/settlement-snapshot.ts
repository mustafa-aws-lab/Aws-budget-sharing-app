import { splitSignature, type ExpenseShare } from "./expense-split";

type Snapshot = { expenseId: string | null; title: string; amountCents: number; paidByUserId: string; splitSignature: string | null };
type CurrentExpense = { id: string; title: string; amountCents: number; paidByUserId: string; isSettled: boolean; participants: ExpenseShare[] };

export function matchingSettlementIds(status: string, snapshots: (Snapshot & { expense: CurrentExpense | null })[]): string[] | null {
  if (status !== "PENDING") return null;
  const ids: string[] = [];
  for (const snapshot of snapshots) {
    const expense = snapshot.expense;
    if (!expense || !snapshot.expenseId || expense.id !== snapshot.expenseId || expense.isSettled ||
      expense.title !== snapshot.title || expense.amountCents !== snapshot.amountCents || expense.paidByUserId !== snapshot.paidByUserId ||
      (snapshot.splitSignature !== null && splitSignature(expense.participants) !== snapshot.splitSignature)) return null;
    ids.push(expense.id);
  }
  return ids.length ? ids : null;
}
