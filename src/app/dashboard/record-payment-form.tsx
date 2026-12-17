"use client";

import { useActionState } from "react";
import { recordPayment } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import { formatCurrencyFromCents } from "@/lib/currency";
import type { PeerDebt } from "@/lib/balances";

export function RecordPaymentForm({ debt }: { debt: PeerDebt }) {
  const [state, action, pending] = useActionState(recordPayment, initialExpenseActionState);
  return <form action={action} className="mt-2 flex flex-wrap items-center gap-2">
    <input type="hidden" name="toUserId" value={debt.toUser.id}/>
    <label className="sr-only" htmlFor={`payment-${debt.fromUser.id}-${debt.toUser.id}`}>Payment amount in dollars</label>
    <input id={`payment-${debt.fromUser.id}-${debt.toUser.id}`} name="amount" type="number" min="0.01" max={debt.amountCents / 100} step="0.01" defaultValue={(debt.amountCents / 100).toFixed(2)} className="w-28 rounded-lg border border-[#dce4dd] px-2 py-1.5 text-sm" required/>
    <button disabled={pending} className="rounded-lg bg-[#214b38] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{pending ? "Recording…" : "Record payment"}</button>
    <span className="text-xs text-[#849188]">Up to {formatCurrencyFromCents(debt.amountCents)}</span>
    {state.error && <span role="alert" className="basis-full text-xs text-[#a3483d]">{state.error}</span>}
    {state.success && <span role="status" className="basis-full text-xs text-[#52764e]">{state.success}</span>}
  </form>;
}
