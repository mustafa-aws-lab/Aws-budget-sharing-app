"use client";

import { useActionState, type FormEvent } from "react";
import { completeChore, deleteChore } from "@/actions/chores";
import { initialChoreActionState } from "@/lib/chore-action-state";

type ChoreActionsProps = {
  choreId: string;
  frequency: "ONCE" | "WEEKLY";
};

export function ChoreActions({ choreId, frequency }: ChoreActionsProps) {
  const [completeState, completeAction, completing] = useActionState(
    completeChore,
    initialChoreActionState,
  );
  const [deleteState, deleteAction, deleting] = useActionState(deleteChore, initialChoreActionState);

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Remove this chore from the household board?")) {
      event.preventDefault();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={completeAction}>
        <input type="hidden" name="choreId" value={choreId} />
        <button
          className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={completing || deleting}
          title={frequency === "WEEKLY" ? "Complete and move to the next weekly turn" : "Mark this chore complete"}
        >
          {completing ? "Saving…" : "Complete"}
        </button>
      </form>
      <form action={deleteAction} onSubmit={confirmDelete}>
        <input type="hidden" name="choreId" value={choreId} />
        <button
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-600 transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={completing || deleting}
          aria-label="Delete chore"
        >
          {deleting ? "Removing…" : "Remove"}
        </button>
      </form>
      {(completeState.error || deleteState.error) && (
        <p className="basis-full text-xs text-rose-700" role="alert">
          {completeState.error ?? deleteState.error}
        </p>
      )}
      {(completeState.success || deleteState.success) && (
        <p className="basis-full text-xs text-emerald-800" role="status">
          {completeState.success ?? deleteState.success}
        </p>
      )}
    </div>
  );
}
