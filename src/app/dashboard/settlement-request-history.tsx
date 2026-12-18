"use client";
import { useActionState, useState, type FormEvent } from "react";
import { ReceiptText } from "lucide-react";
import { setSettlementVisibility } from "@/actions/settlements";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import { formatCurrencyFromCents, type Currency } from "@/lib/currency";
import { ActionToast } from "@/app/dashboard/action-toast";

type Request = { id: string; status: string; totalCents: number; createdAt: Date; decidedAt: Date | null; rejectionNote: string | null;
  requestedBy: { name: string }; decidedBy: { name: string } | null; expenses: { id: string; title: string; amountCents: number; paidByUserId: string; splitSignature: string | null }[];
  acknowledgements: { userId: string; acknowledgedAt: Date | null; user: { name: string } }[]; dismissals: { userId: string }[] };
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function SettlementVisibilityButton({ id, hidden }: { id: string; hidden: boolean }) {
  const [state, action, pending] = useActionState(setSettlementVisibility, initialExpenseActionState);
  function confirm(event: FormEvent<HTMLFormElement>) {
    if (!hidden && !window.confirm("Remove this receipt from your visible history? You can restore it later.")) event.preventDefault();
  }
  return <form action={action} onSubmit={confirm}>
    <input type="hidden" name="requestId" value={id}/><input type="hidden" name="visibility" value={hidden ? "restore" : "hide"}/>
    <button disabled={pending} className="rounded-lg border border-[#cbd8ce] px-3 py-2 text-sm font-semibold text-[#315f49] disabled:opacity-50">{pending ? "Saving…" : hidden ? "Restore" : "Remove from history"}</button>
    {state.error && <p role="alert" className="mt-1 text-sm text-[#a3483d]">{state.error}</p>}
    <ActionToast message={state.success} eventKey={state}/>
  </form>;
}

export function SettlementRequestHistory({ requests, currency, members }: { requests: Request[]; currency: Currency; members: { id: string; name: string }[] }) {
  const [showHidden, setShowHidden] = useState(false);
  const history = requests.filter((request) => request.status !== "PENDING");
  const hiddenCount = history.filter((request) => request.dismissals.length > 0).length;
  const visible = history.filter((request) => showHidden || !request.dismissals.length);
  return <section className="rounded-3xl border border-[#dce4dd] bg-white p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-xl font-semibold text-[#1b3427]"><ReceiptText size={20}/> Settlement receipts</h3>
      {hiddenCount > 0 && <button type="button" aria-pressed={showHidden} onClick={() => setShowHidden(!showHidden)} className="rounded-lg border border-[#cbd8ce] px-3 py-2 text-sm font-semibold text-[#315f49]">{showHidden ? "Hide removed" : `Show removed (${hiddenCount})`}</button>}
    </div>
    {!visible.length ? <p className="mt-3 text-base text-[#53665a]">Your visible settlement receipts will appear here.</p> : <ul className="mt-4 space-y-3">{visible.map((request) => <li key={request.id} className="rounded-2xl border border-[#dce4dd] bg-[#f8f9f4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${request.status === "APPROVED" ? "bg-[#e1efd9] text-[#36583b]" : "bg-[#fff0d5] text-[#805019]"}`}>{request.status}{request.dismissals.length ? " · Removed" : ""}</span>
        <strong className="text-lg text-[#1b3427]">{formatCurrencyFromCents(request.totalCents, currency)}</strong></div>
      <p className="mt-2 text-sm text-[#53665a]">Requested by {request.requestedBy.name} · {date.format(request.createdAt)}</p>
      {request.decidedBy && request.decidedAt && <p className="text-sm text-[#53665a]">{request.status === "APPROVED" ? "Approved" : "Decided"} by {request.decidedBy.name} · {date.format(request.decidedAt)}</p>}
      {request.rejectionNote && <p className="mt-1 text-sm">Note: {request.rejectionNote}</p>}
      <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold text-[#315f49]">View receipt and activity</summary>
        <ol className="mt-3 space-y-2 border-l-2 border-[#cbd8ce] pl-4 text-[#42564a]">
          <li>Request created · {date.format(request.createdAt)}</li>
          {request.acknowledgements.filter((person) => person.acknowledgedAt).map((person) => <li key={person.userId}>{person.user.name} acknowledged · {date.format(person.acknowledgedAt!)}</li>)}
          {request.decidedAt && <li>Decision recorded · {date.format(request.decidedAt)}</li>}
        </ol>
        <ul className="mt-3 divide-y divide-[#dce4dd]">{request.expenses.map((item) => <li key={item.id} className="py-2">
          <div className="flex justify-between gap-2"><span>{item.title}</span><strong>{formatCurrencyFromCents(item.amountCents, currency)}</strong></div>
          <p className="mt-1 text-xs text-[#53665a]">Paid by {members.find((member) => member.id === item.paidByUserId)?.name ?? "former member"}</p>
          {item.splitSignature && <p className="text-xs text-[#53665a]">Shared by {item.splitSignature.split("|").map((share) => members.find((member) => member.id === share.split(":")[0])?.name ?? "former member").join(", ")}</p>}
        </li>)}</ul>
      </details>
      {request.status === "APPROVED" && <div className="mt-3"><SettlementVisibilityButton id={request.id} hidden={request.dismissals.length > 0}/></div>}
    </li>)}</ul>}
  </section>;
}
