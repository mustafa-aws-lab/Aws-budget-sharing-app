"use client";

import { useActionState } from "react";
import { addExpense } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import type { BalanceMember } from "@/lib/balances";

type AddExpenseFormProps = {
  members: BalanceMember[];
  currentUserId: string;
};

export function AddExpenseForm({ members, currentUserId }: AddExpenseFormProps) {
  const [state, formAction, pending] = useActionState(addExpense, initialExpenseActionState);

  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-emerald-800">NEW ENTRY</p>
      <h2 className="mt-2 text-xl font-semibold text-zinc-950">Add an expense</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Record the purchase and who paid. The balance is split equally across household members.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-medium text-zinc-800">
          Description
          <input
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            name="title"
            type="text"
            placeholder="Groceries, electricity bill…"
            maxLength={120}
            required
          />
        </label>

        <label className="block space-y-2 text-sm font-medium text-zinc-800">
          Amount (USD)
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
            <input
              className="w-full rounded-xl border border-zinc-300 py-3 pl-8 pr-4 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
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

        <label className="block space-y-2 text-sm font-medium text-zinc-800">
          Paid by
          <select
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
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

        {state.error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
            {state.success}
          </p>
        )}

        <button
          className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={pending || members.length === 0}
        >
          {pending ? "Saving expense…" : "Add expense"}
        </button>
      </form>
    </section>
  );
}
