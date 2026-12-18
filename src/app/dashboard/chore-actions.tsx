"use client";

import { useActionState, type FormEvent } from "react";
import { completeChore, deleteChore } from "@/actions/chores";
import { initialChoreActionState } from "@/lib/chore-action-state";
import { Check, LoaderCircle, Trash2 } from "lucide-react";
import { ActionToast } from "@/app/dashboard/action-toast";

type ChoreActionsProps = {
  choreId: string;
  frequency: "ONCE" | "WEEKLY";
  canDelete: boolean;
};

export function ChoreActions({ choreId, frequency, canDelete }: ChoreActionsProps) {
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#214b38] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#173d30] disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={completing || deleting}
          title={frequency === "WEEKLY" ? "Complete and move to the next weekly turn" : "Mark this chore complete"}
        >
          {completing ? <><LoaderCircle size={14} className="animate-spin"/> Saving…</> : <><Check size={14}/> Complete</>}
        </button>
      </form>
      {canDelete && <form action={deleteAction} onSubmit={confirmDelete}>
        <input type="hidden" name="choreId" value={choreId} />
        <button
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3e7e1] px-3 py-2.5 text-xs font-semibold text-[#78857c] transition hover:border-[#efd1cb] hover:bg-[#fff8f5] hover:text-[#a3483d] disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={completing || deleting}
          aria-label="Delete chore"
        >
          {deleting ? <><LoaderCircle size={14} className="animate-spin"/> Removing…</> : <><Trash2 size={14}/> Remove</>}
        </button>
      </form>}
      {(completeState.error || deleteState.error) && (
        <p className="basis-full text-xs text-[#a3483d]" role="alert">
          {completeState.error ?? deleteState.error}
        </p>
      )}
      <ActionToast message={completeState.success} eventKey={completeState}/>
      <ActionToast message={deleteState.success} eventKey={deleteState}/>
    </div>
  );
}
