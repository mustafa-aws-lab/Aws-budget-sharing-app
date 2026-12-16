"use client";

import { useActionState } from "react";
import { createChore } from "@/actions/chores";
import { initialChoreActionState } from "@/lib/chore-action-state";
import type { BalanceMember } from "@/lib/balances";

type CreateChoreFormProps = {
  members: BalanceMember[];
  currentUserId: string;
};

export function CreateChoreForm({ members, currentUserId }: CreateChoreFormProps) {
  const [state, formAction, pending] = useActionState(createChore, initialChoreActionState);

  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-emerald-800">ADD TO THE ROUTINE</p>
      <h2 className="mt-2 text-xl font-semibold text-zinc-950">Create a chore</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Add a one-time task or set a weekly routine for your household.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-medium text-zinc-800">
          Chore
          <input
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            name="title"
            type="text"
            placeholder="Take out the recycling"
            maxLength={120}
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium text-zinc-800">
            Assign to
            <select
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
              name="assignedUserId"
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

          <label className="block space-y-2 text-sm font-medium text-zinc-800">
            Due date
            <input
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
              name="dueDate"
              type="date"
              required
            />
          </label>
        </div>

        <label className="block space-y-2 text-sm font-medium text-zinc-800">
          Repeat
          <select
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            name="frequency"
            defaultValue="ONCE"
            required
          >
            <option value="ONCE">One time</option>
            <option value="WEEKLY">Every week</option>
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
          {pending ? "Adding chore…" : "Add chore"}
        </button>
      </form>
    </section>
  );
}
