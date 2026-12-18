"use client";

import { useActionState, useEffect, useId, useRef, type ReactNode } from "react";
import { decideSettlement, requestSettlement } from "@/actions/settlements";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import type { PeerDebt } from "@/lib/balances";

type ExpenseLine = { id: string; title: string; amountCents: number };
type Pending = { id: string; requestedByUserId: string; requestedBy: { name: string }; totalCents: number; expenses: { id: string; title: string; amountCents: number }[] };

function ConfirmDialog({ label, title, children, action, disabled = false }: {
  label: string; title: string; children: ReactNode; action?: ReactNode; disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return <>
    <button type="button" disabled={disabled} onClick={() => dialog.current?.showModal()} className="rounded-xl bg-[#214b38] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{label}</button>
    <dialog ref={dialog} aria-labelledby={titleId} className="m-auto max-h-[85vh] w-[min(92vw,32rem)] overflow-y-auto rounded-3xl border border-[#dce4dd] bg-white p-6 text-[#172a22] shadow-xl backdrop:bg-black/40">
      <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">{action}<button type="button" onClick={() => dialog.current?.close()} className="rounded-xl border border-[#dce4dd] px-4 py-2.5 text-sm font-semibold">Cancel</button></div>
    </dialog>
  </>;
}

function SubmitRequest({ owner, expenses }: { owner: boolean; expenses: ExpenseLine[] }) {
  const [state, action, pending] = useActionState(requestSettlement, initialExpenseActionState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.success) form.current?.closest("dialog")?.close(); }, [state.success]);
  return <form ref={form} action={action}>
    <input type="hidden" name="expenses" value={JSON.stringify(expenses.map(({ id, title, amountCents }) => ({ id, title, amountCents })))}/>
    <button disabled={pending} className="rounded-xl bg-[#214b38] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Submitting…" : owner ? "Settle now" : "Send request"}</button>
    {state.error && <p role="alert" className="mt-2 text-sm text-[#a3483d]">{state.error}</p>}
    {state.success && <p role="status" className="mt-2 text-sm text-[#315f49]">{state.success}</p>}
  </form>;
}

function Decision({ requestId, decision }: { requestId: string; decision: "APPROVE" | "REJECT" | "CANCEL" }) {
  const [state, action, pending] = useActionState(decideSettlement, initialExpenseActionState);
  const label = decision === "APPROVE" ? "Approve" : decision === "REJECT" ? "Reject" : "Cancel request";
  return <ConfirmDialog label={label} title={`${label}?`}>
    <p className="text-sm text-[#50645a]">{decision === "APPROVE" ? "The included expenses will be marked settled." : "This request will be closed and its expenses will stay unsettled."}</p>
    <form action={action} className="mt-3">
      <input type="hidden" name="requestId" value={requestId}/><input type="hidden" name="decision" value={decision}/>
      {decision === "REJECT" && <label className="block text-sm">Optional note<input name="note" maxLength={300} className="mt-1 w-full rounded-lg border border-[#dce4dd] p-2"/></label>}
      <button disabled={pending} className="mt-3 rounded-xl bg-[#214b38] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : `Confirm ${label.toLowerCase()}`}</button>
      {state.error && <p role="alert" className="mt-2 text-sm text-[#a3483d]">{state.error}</p>}
      {state.success && <p role="status" className="mt-2 text-sm text-[#315f49]">{state.success}</p>}
    </form>
  </ConfirmDialog>;
}

function ExpenseList({ expenses, currency }: { expenses: ExpenseLine[]; currency: Currency }) {
  return <ul className="mt-3 divide-y divide-[#e7e9e1] text-sm">{expenses.map((expense) => <li key={expense.id} className="flex justify-between gap-3 py-2"><span>{expense.title}</span><strong>{formatCurrencyFromCents(expense.amountCents, currency)}</strong></li>)}</ul>;
}

export function SettlementControls({ debts, expenses, pendingRequest, currentUserId, owner, currency }: {
  debts: PeerDebt[]; expenses: ExpenseLine[]; pendingRequest: Pending | null; currentUserId: string; owner: boolean; currency: Currency;
}) {
  const total = expenses.reduce((sum, item) => sum + item.amountCents, 0);
  if (pendingRequest) return <div className="mt-5 rounded-2xl bg-[#fff2dc] p-4">
    <h3 className="font-semibold">Pending settlement</h3>
    <p className="mt-1 text-sm">Requested by {pendingRequest.requestedBy.name} · {formatCurrencyFromCents(pendingRequest.totalCents, currency)}</p>
    <ExpenseList expenses={pendingRequest.expenses} currency={currency}/>
    <div className="mt-3 flex flex-wrap gap-2">
      {owner ? <><Decision requestId={pendingRequest.id} decision="APPROVE"/><Decision requestId={pendingRequest.id} decision="REJECT"/></> : <p className="text-sm">Waiting for owner approval.</p>}
      {pendingRequest.requestedByUserId === currentUserId && <Decision requestId={pendingRequest.id} decision="CANCEL"/>}
    </div>
  </div>;
  return <div className="mt-5">
    <ConfirmDialog label="Settle up" title="Confirm settlement" disabled={!expenses.length} action={<SubmitRequest owner={owner} expenses={expenses}/>}
    >
      <p className="text-sm">Included expenses total <strong>{formatCurrencyFromCents(total, currency)}</strong>.</p>
      {debts.length > 0 && <ul className="mt-3 space-y-1 text-sm">{debts.map((debt) => <li key={`${debt.fromUser.id}-${debt.toUser.id}`}>{debt.fromUser.name} owes {debt.toUser.name} {formatCurrencyFromCents(debt.amountCents, currency)}</li>)}</ul>}
      <ExpenseList expenses={expenses} currency={currency}/>
    </ConfirmDialog>
  </div>;
}
