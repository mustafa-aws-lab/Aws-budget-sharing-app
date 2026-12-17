"use client";

import { useActionState, type FormEvent } from "react";
import { settleExpenses } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import { Check, LoaderCircle } from "lucide-react";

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
          className="inline-flex items-center gap-2 rounded-xl bg-[#214b38] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173d30] disabled:cursor-not-allowed disabled:opacity-45"
          type="submit"
          disabled={pending || unsettledCount === 0}
        >
          {pending ? <><LoaderCircle size={16} className="animate-spin"/> Settling expenses…</> : <><Check size={16}/> Settle all balances</>}
        </button>
      </form>
      {state.error && <p className="mt-3 text-sm text-[#a3483d]" role="alert">{state.error}</p>}
      {state.success && <p className="mt-3 text-sm text-[#52764e]" role="status">{state.success}</p>}
    </div>
  );
}
