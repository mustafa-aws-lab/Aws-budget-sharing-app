import type { PeerDebt } from "@/lib/balances";
import { formatCurrencyFromCents } from "@/lib/currency";
import { SettleAllButton } from "@/app/dashboard/settle-all-button";

type NetBalancesCardProps = {
  debts: PeerDebt[];
  unsettledCount: number;
};

export function NetBalancesCard({ debts, unsettledCount }: NetBalancesCardProps) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">HOUSEHOLD SNAPSHOT</p>
          <h2 className="mt-2 text-xl font-semibold text-zinc-950">Net balances</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Open expenses are split equally between household members.
          </p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          {unsettledCount} unsettled
        </span>
      </div>

      {debts.length > 0 ? (
        <ul className="mt-6 divide-y divide-zinc-100">
          {debts.map((debt) => (
            <li
              key={`${debt.fromUser.id}-${debt.toUser.id}`}
              className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <p className="text-sm text-zinc-700">
                <span className="font-semibold text-zinc-950">{debt.fromUser.name}</span>
                <span> owes </span>
                <span className="font-semibold text-zinc-950">{debt.toUser.name}</span>
              </p>
              <span className="font-semibold tabular-nums text-zinc-950">
                {formatCurrencyFromCents(debt.amountCents)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
          No one owes a net amount for the current open expenses.
        </p>
      )}

      <SettleAllButton unsettledCount={unsettledCount} />
    </section>
  );
}
