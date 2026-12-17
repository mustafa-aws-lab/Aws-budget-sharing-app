"use client";

import { useActionState } from "react";
import { createChore } from "@/actions/chores";
import { initialChoreActionState } from "@/lib/chore-action-state";
import type { BalanceMember } from "@/lib/balances";
import { ArrowRight, CalendarCheck, LoaderCircle } from "lucide-react";

type CreateChoreFormProps = {
  members: BalanceMember[];
  currentUserId: string;
};

export function CreateChoreForm({ members, currentUserId }: CreateChoreFormProps) {
  const [state, formAction, pending] = useActionState(createChore, initialChoreActionState);

  return (
    <section className="rounded-[1.75rem] border border-[#e7e9e1] bg-white p-6 shadow-[0_15px_45px_-35px_rgba(18,57,39,.36)] sm:p-8">
      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#a48662]"><CalendarCheck size={14}/> KEEP THE RHYTHM GOING</p>
      <h2 className="mt-2 text-xl font-semibold tracking-[-.025em] text-[#1b3427]">Create a chore</h2>
      <p className="mt-2 text-sm leading-6 text-[#758279]">
        Add a one-time task or set a weekly routine for your household.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Chore
          <input
            className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
            name="title"
            type="text"
            placeholder="Take out the recycling"
            maxLength={120}
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
            Assign to
            <select
              className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-3 py-3 text-sm font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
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

          <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
            Due date
            <input
              className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-3 py-3 text-sm font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
              name="dueDate"
              type="date"
              required
            />
          </label>
        </div>

        <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
          Repeat
          <select
            className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-sm font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
            name="frequency"
            defaultValue="ONCE"
            required
          >
            <option value="ONCE">One time</option>
            <option value="WEEKLY">Every week</option>
          </select>
        </label>

        {state.error && (
          <p className="rounded-xl border border-[#f4d5d0] bg-[#fff6f3] px-4 py-3 text-sm text-[#a3483d]" role="alert">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded-xl border border-[#d8e7d3] bg-[#f1f7ee] px-4 py-3 text-sm text-[#52764e]" role="status">
            {state.success}
          </p>
        )}

        <button
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#214b38] px-4 py-3 font-semibold text-white transition hover:bg-[#173d30] disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={pending || members.length === 0}
        >
          {pending ? <><LoaderCircle size={17} className="animate-spin"/> Adding chore…</> : <>Add chore <ArrowRight size={17}/></>}
        </button>
      </form>
    </section>
  );
}
