"use client";
import { useActionState, type FormEvent } from "react";
import { setSettledExpenseVisibility } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import { ActionToast } from "@/app/dashboard/action-toast";

export function SettledExpenseVisibilityButton({ id, hidden }: { id: string; hidden: boolean }) {
  const [state, action, pending] = useActionState(setSettledExpenseVisibility, initialExpenseActionState);
  function confirm(event: FormEvent<HTMLFormElement>) {
    if (!hidden && !window.confirm("Remove this expense from your ledger view? You can restore it later.")) event.preventDefault();
  }
  return <form action={action} onSubmit={confirm}>
    <input type="hidden" name="expenseId" value={id}/><input type="hidden" name="visibility" value={hidden ? "restore" : "hide"}/>
    <button disabled={pending} className="rounded-lg border border-[#cbd8ce] px-3 py-2 text-sm font-semibold text-[#315f49] disabled:opacity-50">{pending ? "Saving…" : hidden ? "Restore expense" : "Remove from ledger"}</button>
    {state.error && <p role="alert" className="mt-1 text-sm text-[#a3483d]">{state.error}</p>}
    <ActionToast message={state.success} eventKey={state}/>
  </form>;
}
