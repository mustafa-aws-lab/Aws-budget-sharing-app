import { formatCurrencyFromCents, type Currency } from "@/lib/currency";

type Request = { id: string; status: string; totalCents: number; createdAt: Date; decidedAt: Date | null; rejectionNote: string | null;
  requestedBy: { name: string }; decidedBy: { name: string } | null; expenses: { id: string; title: string; amountCents: number }[] };
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function SettlementRequestHistory({ requests, currency }: { requests: Request[]; currency: Currency }) {
  const history = requests.filter((request) => request.status !== "PENDING");
  return <section className="rounded-3xl border border-[#e7e9e1] bg-white p-6">
    <h3 className="text-lg font-semibold text-[#1b3427]">Settlement history</h3>
    {!history.length ? <p className="mt-2 text-sm text-[#647267]">Decided settlements will appear here.</p> : <ul className="mt-3 divide-y divide-[#e7e9e1]">{history.map((request) => <li key={request.id} className="py-4">
      <p className="font-semibold">{request.status.toLowerCase()} · {formatCurrencyFromCents(request.totalCents, currency)}</p>
      <p className="mt-1 text-sm text-[#647267]">Requested by {request.requestedBy.name} on {date.format(request.createdAt)}{request.decidedBy && <> · Decided by {request.decidedBy.name}</>}{request.decidedAt && <> on {date.format(request.decidedAt)}</>}</p>
      {request.rejectionNote && <p className="mt-1 text-sm">Note: {request.rejectionNote}</p>}
      <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold text-[#315f49]">Included expenses ({request.expenses.length})</summary><ul className="mt-2">{request.expenses.map((item) => <li key={item.id}>{item.title} · {formatCurrencyFromCents(item.amountCents, currency)}</li>)}</ul></details>
    </li>)}</ul>}
  </section>;
}
