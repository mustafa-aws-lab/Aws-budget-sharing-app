"use client";

import { useActionState } from "react";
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
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-semibold text-emerald-800">
          1
        </div>
        <h2 className="mt-5 text-xl font-semibold text-zinc-950">Create a household</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Start a shared space. You’ll become its owner and can invite the rest of your household.
        </p>
        <form action={createAction} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-medium text-zinc-800">
            Household name
            <input
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
              name="name"
              type="text"
              placeholder="The Miller household"
              minLength={2}
              maxLength={80}
              required
            />
          </label>
          {createState.error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
              {createState.error}
            </p>
          )}
          <button
            className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={creating}
          >
            {creating ? "Creating household…" : "Create household"}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-lg font-semibold text-amber-800">
          2
        </div>
        <h2 className="mt-5 text-xl font-semibold text-zinc-950">Join a household</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Already have an invite? Enter the six-character code shared by a household owner.
        </p>
        <form action={joinAction} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-medium text-zinc-800">
            Invite code
            <input
              className="w-full rounded-xl border border-zinc-300 px-4 py-3 font-mono text-lg uppercase tracking-[0.25em] outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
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
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
              {joinState.error}
            </p>
          )}
          <button
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 font-semibold text-zinc-900 transition hover:bg-zinc-50 disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={joining}
          >
            {joining ? "Joining household…" : "Join household"}
          </button>
        </form>
      </section>
    </div>
  );
}
