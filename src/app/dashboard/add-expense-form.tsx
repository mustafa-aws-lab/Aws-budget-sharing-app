"use client";
import { ReceiptField } from "./receipt-field";

import { useActionState, useRef, useEffect } from "react";
import { addExpense } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import type { BalanceMember } from "@/lib/balances";
import { ArrowRight, Plus, X, LoaderCircle } from "lucide-react";
import type { Currency } from "@/lib/currency";
import { ActionToast } from "@/app/dashboard/action-toast";
import { expenseCategories, categoryLabels } from "@/lib/expense-categories";

type AddExpenseFormProps = {
  members: BalanceMember[];
  currentUserId: string;
  currency: Currency;
};

export function AddExpenseForm({ members, currentUserId, currency }: AddExpenseFormProps) {
  const [state, formAction, pending] = useActionState(addExpense, initialExpenseActionState);

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (state.success) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d4f08a] px-4 py-3 text-sm font-bold text-[#153e2f] shadow-sm transition hover:bg-[#e2f8ab]"><Plus size={18}/> Add expense</button>
      <ActionToast message={state.success} eventKey={state}/>
      <dialog ref={dialog} aria-label="Add an expense" className="m-auto max-h-[90dvh] w-[min(94vw,32rem)] overflow-y-auto rounded-3xl bg-white p-5 text-left text-[#172a22] shadow-xl backdrop:bg-[#0a241c]/55 backdrop:backdrop-blur-sm sm:p-7">
      <button type="button" className="float-right grid size-9 place-items-center rounded-full bg-[#eff4ed]" aria-label="Close" onClick={() => dialog.current?.close()}><X size={18}/></button>
      <h2 className="mt-2 text-xl font-semibold tracking-[-.025em] text-[#1b3427]">Add an expense</h2>
      <p className="mt-2 text-sm leading-6 text-[#53665a]">
        Choose who shared the cost and attach a receipt if you have one.
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Description
          <input
            className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-2 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
            name="title"
            type="text"
            placeholder="Groceries, electricity bill…"
            maxLength={120}
            required
          />
        </label>

        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Category
          <select name="category" defaultValue="OTHER" className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-2 font-normal">
            {expenseCategories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}
          </select>
        </label>

        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Amount ({currency})
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#53665a]">{currency === "USD" ? "$" : "₨"}</span>
            <input
              className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] py-3 pl-8 pr-4 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
              name="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              max="21474836.47"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>
        </label>

        <fieldset className="space-y-2 text-sm text-[#344b3f]">
          <legend className="font-semibold">Split between</legend>
          <p className="text-xs text-[#53665a]">Selected members share the amount equally.</p>
          {members.map((member) => <label key={member.id} className="mr-3 inline-flex items-center gap-2"><input type="checkbox" name="splitUserIds" value={member.id} defaultChecked className="accent-[#214b38]"/>{member.name}{member.id === currentUserId ? " (you)" : ""}</label>)}
        </fieldset>

        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Paid by
          <select
            className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-2 text-[15px] font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
            name="paidByUserId"
            defaultValue={currentUserId}
            required
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}{member.id === currentUserId ? " (you)" : ""}
              </option>
            ))}
          </select>
        </label>

        <ReceiptField />
        {state.error && (
          <p className="rounded-xl border border-[#f4d5d0] bg-[#fff6f3] px-4 py-3 text-sm text-[#a3483d]" role="alert">
            {state.error}
          </p>
        )}


        <button
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#214b38] px-4 py-3 font-semibold text-white transition hover:bg-[#173d30] disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={pending || members.length === 0}
        >
          {pending ? <><LoaderCircle size={17} className="animate-spin"/> Saving expense…</> : <>Save expense <ArrowRight size={17}/></>}
        </button>
      </form>
      </dialog>
    </>
  );
}
