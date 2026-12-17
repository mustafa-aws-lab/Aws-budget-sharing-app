"use client";

import { useActionState } from "react";
import { ArrowRight, House, KeyRound, LoaderCircle } from "lucide-react";
import { createHousehold, joinHousehold } from "@/app/actions/household";
import { initialActionState } from "@/lib/action-state";

export function OnboardingForm() {
  const [createState, createAction, creating] = useActionState(
    createHousehold,
    initialActionState,
  );
  const [joinState, joinAction, joining] = useActionState(joinHousehold, initialActionState);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="group rounded-[1.75rem] border border-[#e6e9de] bg-white p-6 shadow-[0_18px_50px_-36px_rgba(24,57,40,.4)] transition hover:-translate-y-1 hover:shadow-[0_25px_60px_-35px_rgba(24,57,40,.28)] sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8efdf] text-[#315f49]"><House size={21} /></div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#81977f]">Option one · Start fresh</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#1b3427]">Create a household</h2>
        <p className="mt-2 text-sm leading-6 text-[#718077]">
          Start a shared space. You’ll become its owner and can invite the rest of your household.
        </p>
        <form action={createAction} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
            Household name
            <input
              className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3.5 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
              name="name"
              type="text"
              placeholder="The Miller household"
              minLength={2}
              maxLength={80}
              required
            />
          </label>
          {createState.error && (
            <p className="rounded-xl border border-[#f4d5d0] bg-[#fff6f3] px-4 py-3 text-sm text-[#a3483d]" role="alert">
              {createState.error}
            </p>
          )}
          <button
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#214b38] px-4 py-3.5 font-semibold text-white transition hover:bg-[#173d30] disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={creating}
          >
            {creating ? <><LoaderCircle size={17} className="animate-spin" /> Creating household…</> : <>Create household <ArrowRight size={17} /></>}
          </button>
        </form>
      </section>

      <section className="group rounded-[1.75rem] border border-[#e6e9de] bg-white p-6 shadow-[0_18px_50px_-36px_rgba(24,57,40,.4)] transition hover:-translate-y-1 hover:shadow-[0_25px_60px_-35px_rgba(24,57,40,.28)] sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0dc] text-[#a9692b]"><KeyRound size={20} /></div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-[#a48662]">Option two · Find your people</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#1b3427]">Join a household</h2>
        <p className="mt-2 text-sm leading-6 text-[#718077]">
          Already have an invite? Enter the six-character code shared by a household owner.
        </p>
        <form action={joinAction} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
            Invite code
            <input
              className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3.5 font-mono text-lg uppercase tracking-[.25em] text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
              name="inviteCode"
              type="text"
              placeholder="ABC123"
              minLength={6}
              maxLength={6}
              autoCapitalize="characters"
              autoComplete="off"
              required
            />
          </label>
          {joinState.error && (
            <p className="rounded-xl border border-[#f4d5d0] bg-[#fff6f3] px-4 py-3 text-sm text-[#a3483d]" role="alert">
              {joinState.error}
            </p>
          )}
          <button
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[#d5ded6] bg-white px-4 py-3.5 font-semibold text-[#345944] transition hover:border-[#9bb49f] hover:bg-[#f8faf7] disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={joining}
          >
            {joining ? <><LoaderCircle size={17} className="animate-spin" /> Joining household…</> : <>Join household <ArrowRight size={17} /></>}
          </button>
        </form>
      </section>
    </div>
  );
}
