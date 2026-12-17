"use client";
import { useActionState } from "react";
import { regenerateInviteCode } from "@/app/actions/household";
import { initialActionState } from "@/lib/action-state";

export function InviteCodeControls({ owner }: { owner: boolean }) {
  const [state, action, pending] = useActionState(regenerateInviteCode, initialActionState);
  if (!owner) return null;
  return <form action={action} className="mt-2">
    <button type="submit" disabled={pending} className="text-xs font-semibold text-[#d4f08a] underline underline-offset-2 disabled:opacity-50">{pending ? "Generating…" : "Generate a new code"}</button>
    {state.error && <p role="alert" className="mt-1 text-xs text-red-200">{state.error}</p>}
  </form>;
}
