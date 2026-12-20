"use client";
import { ActionToast } from "./action-toast";
import { useActionState } from "react";
import { updateCurrency } from "@/actions/preferences";
import { initialActionState } from "@/lib/action-state";
import type { Currency } from "@/lib/currency";

export function CurrencySetting({ currency }: { currency: Currency }) {
  const [state, action, pending] = useActionState(updateCurrency, initialActionState);
  return <section className="rounded-3xl border border-[#dce4dd] bg-white p-5">
    <h2 className="text-lg font-semibold text-[#1b3427]">Household currency</h2>
    <p className="mt-1 text-sm text-[#53665a]">Changing the currency changes the display label. Existing amounts are not converted.</p>
    <form action={action} className="mt-3 flex flex-wrap gap-3">
      <label className="sr-only" htmlFor="household-currency">Currency</label><select key={currency} id="household-currency" name="currency" defaultValue={currency} className="rounded-lg border border-[#cbd8ce] px-3 py-2"><option value="USD">USD</option><option value="PKR">PKR</option></select>
      <button disabled={pending} className="rounded-lg bg-[#214b38] px-4 py-2 font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : "Save currency"}</button>
      <ActionToast message={state.success ?? null} eventKey={state}/>
      {state.error && <p role="alert" className="text-sm text-[#a3483d]">{state.error}</p>}
    </form>
  </section>;
}
