"use client";

import { useActionState, type FormEvent } from "react";
import { settleExpenses } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";

type SettleAllButtonProps = {
  unsettledCount: number;
};

export function SettleAllButton({ unsettledCount }: SettleAllButtonProps) {
  const [state, formAction, pending] = useActionState(settleExpenses, initialExpenseActionState);

  function confirmSettlement(event: FormEvent<HTMLFormElement>) {
    if (unsettledCount === 0) return;

    const confirmed = window.confirm(
      `This will mark all ${unsettledCount} unsettled expense${unsettledCount === 1 ? "" : "s"} as settled. Continue only if everyone has paid back what they owe.`,
    );

    if (!confirmed) event.preventDefault();
  }

  return (
    <div className="mt-5">
      <form action={formAction} onSubmit={confirmSettlement}>
        <button
          className="rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={pending || unsettledCount === 0}
        >
          {pending ? "Settling expenses…" : "Settle All Balances"}
        </button>
      </form>
      {state.error && <p className="mt-3 text-sm text-rose-700" role="alert">{state.error}</p>}
      {state.success && <p className="mt-3 text-sm text-emerald-800" role="status">{state.success}</p>}
    </div>
  );
}
