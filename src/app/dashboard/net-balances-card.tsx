import type { PeerDebt } from "@/lib/balances";
import { formatCurrencyFromCents } from "@/lib/currency";
import { RecordPaymentForm } from "@/app/dashboard/record-payment-form";
import { ArrowDownLeft, CircleCheck, HandCoins } from "lucide-react";

type NetBalancesCardProps = {
  debts: PeerDebt[];
  unsettledCount: number;
  currentUserId: string;
};

export function NetBalancesCard({ debts, unsettledCount, currentUserId }: NetBalancesCardProps) {
  return (
    <section className="rounded-[1.75rem] border border-[#e7e9e1] bg-white p-6 shadow-[0_15px_45px_-35px_rgba(18,57,39,.36)] sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e8efdf] text-[#4c754f]"><HandCoins size={20} /></span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#84947e]">HOUSEHOLD SNAPSHOT</p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-.025em] text-[#1b3427]">Net balances</h2>
            <p className="mt-2 text-sm leading-5 text-[#758279]">Open expenses are split equally between household members.</p>
          </div>
        </div>
        <span className="rounded-full bg-[#fff2dc] px-3 py-1.5 text-xs font-semibold text-[#9a672c]">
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
              <p className="flex items-center gap-2 text-sm text-[#68776e]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f1eee6] text-[#86765d]"><ArrowDownLeft size={15}/></span><span className="font-semibold text-[#263b2e]">{debt.fromUser.name}</span>
                <span> owes </span>
                <span className="font-semibold text-[#263b2e]">{debt.toUser.name}</span>
              </p>
              <div className="text-right">
                <span className="rounded-xl bg-[#f3f6ef] px-3 py-2 font-semibold tabular-nums text-[#315f49]">
                  {formatCurrencyFromCents(debt.amountCents)}
                </span>
                {debt.fromUser.id === currentUserId && <RecordPaymentForm debt={debt} />}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 flex items-center gap-3 rounded-2xl bg-[#f1f6ed] px-4 py-4 text-sm text-[#47664d]">
          <CircleCheck size={19} className="shrink-0"/> Everyone is even on the current open expenses.
        </p>
      )}

      <p className="mt-5 text-xs text-[#87938c]">Record payments individually. Amounts are editable and each payment stays in settlement history.</p>
    </section>
  );
}
