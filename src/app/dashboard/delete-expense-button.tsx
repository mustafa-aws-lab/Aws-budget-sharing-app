"use client";
import { useActionState, type FormEvent } from "react";
import { deleteExpense } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";

export function DeleteExpenseButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(deleteExpense, initialExpenseActionState);
  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Delete this expense from the household ledger?")) event.preventDefault();
  }
  return <form action={action} onSubmit={confirmDelete}>
    <input type="hidden" name="expenseId" value={id}/>
    <button className="text-xs font-semibold text-[#a3483d] hover:underline disabled:opacity-50" disabled={pending} type="submit">{pending ? "Removing…" : "Delete"}</button>
    {state.error && <span role="alert" className="ml-2 text-xs text-[#a3483d]">{state.error}</span>}
  </form>;
}
