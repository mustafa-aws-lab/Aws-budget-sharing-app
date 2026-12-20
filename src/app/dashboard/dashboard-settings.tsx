"use client";
import { ActionToast } from "./action-toast";
import Image from "next/image";
import { useActionState } from "react";
import { updateDashboardPreferences } from "@/actions/preferences";
import { initialActionState } from "@/lib/action-state";
import { householdCovers, coverDetails, type HouseholdCover } from "@/lib/household-covers";
import type { Currency } from "@/lib/currency";

export function DashboardSettings({ cover, budget, currency }: { cover: HouseholdCover; budget: number | null; currency: Currency }) {
  const [state, action, pending] = useActionState(updateDashboardPreferences, initialActionState);
  return <section className="rounded-[1.75rem] border border-[#dce4dd] bg-white p-5 sm:p-7">
    <h2 className="text-xl font-semibold text-[#1b3427]">Personalize your household</h2>
    <p className="mt-1 text-sm text-[#53665a]">Choose a landscape cover and an optional monthly spending target.</p>
    <form action={action} className="mt-5 space-y-5">
      <fieldset><legend className="mb-3 font-semibold text-[#263b2e]">Household cover</legend>
        <div className="grid gap-3 sm:grid-cols-3">{householdCovers.map((item) => <label key={item} className="cursor-pointer rounded-2xl border border-[#dce4dd] p-2 has-[:checked]:border-[#315f49] has-[:checked]:bg-[#edf4e8]">
          <Image src={coverDetails[item].image} alt="" width={600} height={360} className="h-auto w-full rounded-xl"/>
          <span className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#263b2e]"><input type="radio" name="cover" value={item} defaultChecked={cover === item} className="accent-[#214b38]"/>{coverDetails[item].label}</span>
        </label>)}</div>
      </fieldset>
      <label className="block text-sm font-semibold text-[#263b2e]">Monthly budget ({currency}, optional)
        <input name="monthlyBudget" type="number" min="0.01" max="21474836.47" step="0.01" defaultValue={budget === null ? "" : (budget / 100).toFixed(2)} placeholder="No budget set" className="mt-2 block w-full max-w-xs rounded-xl border border-[#cbd8ce] px-4 py-3 font-normal"/>
      </label>
      <button disabled={pending} className="rounded-xl bg-[#214b38] px-5 py-3 font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : "Save preferences"}</button>
      <ActionToast message={state.success ?? null} eventKey={state}/>
      {state.error && <p role="alert" className="text-sm text-[#a3483d]">{state.error}</p>}
    </form>
  </section>;
}
