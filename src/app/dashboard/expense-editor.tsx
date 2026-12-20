"use client";
import { ReceiptField } from "./receipt-field";
import { useActionState } from "react";
import { updateExpense } from "@/actions/expenses";
import { initialExpenseActionState } from "@/lib/expense-action-state";
import type { BalanceMember } from "@/lib/balances";
import type { Currency } from "@/lib/currency";
import { ActionToast } from "@/app/dashboard/action-toast";
import { expenseCategories, categoryLabels, type ExpenseCategory } from "@/lib/expense-categories";

export function ExpenseEditor({ expense, members, currency }: { expense: { id: string; receipt: { expenseId: string } | null; title: string; amountCents: number; paidByUserId: string; category: ExpenseCategory; participants: { userId: string }[] }; members: BalanceMember[]; currency: Currency }) {
  const [state, action, pending] = useActionState(updateExpense, initialExpenseActionState);
  return <details className="mt-2 min-w-0 max-w-full open:w-full"><summary className="cursor-pointer text-sm font-semibold text-[#315f49]">Edit expense</summary>
    <form action={action} className="mt-3 space-y-3 rounded-xl bg-[#f5f7f1] p-3 text-sm">
      <input type="hidden" name="expenseId" value={expense.id}/>
      <label className="block">Description<input name="title" defaultValue={expense.title} required maxLength={120} className="mt-1 w-full rounded-lg border bg-white p-2"/></label>
      <label className="block">Category<select name="category" defaultValue={expense.category} className="mt-1 w-full rounded-lg border bg-white p-2">{expenseCategories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}</select></label>
      <label className="block">Amount ({currency})<input name="amount" type="number" min="0.01" max="21474836.47" step="0.01" defaultValue={(expense.amountCents / 100).toFixed(2)} required className="mt-1 w-full rounded-lg border bg-white p-2"/></label>
      <label className="block">Paid by<select name="paidByUserId" defaultValue={expense.paidByUserId} className="mt-1 w-full rounded-lg border bg-white p-2">{members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label>
      <fieldset><legend className="font-semibold">Split between</legend>{members.map((member) => <label key={member.id} className="mr-3 inline-flex items-center gap-1"><input type="checkbox" name="splitUserIds" value={member.id} defaultChecked={expense.participants.some((share) => share.userId === member.id)}/>{member.name}</label>)}</fieldset>
      <ReceiptField attached={!!expense.receipt} />
      <button disabled={pending} className="rounded-lg bg-[#214b38] px-3 py-2 font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : "Save changes"}</button>
      {state.error && <p role="alert" className="text-[#a3483d]">{state.error}</p>}
      <ActionToast message={state.success} eventKey={state}/>
    </form>
  </details>;
}
