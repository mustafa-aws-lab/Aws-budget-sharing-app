import { formatCurrencyFromCents } from "@/lib/currency";

type Payment = { id: string; amountCents: number; createdAt: Date; fromUser: { name: string }; toUser: { name: string }; recordedBy: { name: string } };
const dates = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export function SettlementHistory({ payments }: { payments: Payment[] }) {
  return <section className="rounded-3xl border border-[#e7e9e1] bg-white p-6">
    <h3 className="text-lg font-semibold text-[#1b3427]">Settlement history</h3>
    {payments.length === 0 ? <p className="mt-2 text-sm text-[#829087]">Payments you record will appear here.</p> : <ul className="mt-3 divide-y divide-zinc-100">{payments.map((payment) => <li key={payment.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span><strong>{payment.fromUser.name}</strong> paid <strong>{payment.toUser.name}</strong><span className="ml-2 text-xs text-[#849188]">Recorded by {payment.recordedBy.name}</span></span><span className="font-semibold text-[#315f49]">{formatCurrencyFromCents(payment.amountCents)} · {dates.format(payment.createdAt)}</span></li>)}</ul>}
  </section>;
}
