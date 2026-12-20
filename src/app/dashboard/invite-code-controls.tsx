"use client";
import { useActionState, useState } from "react";
import { regenerateInviteCode } from "@/app/actions/household";
import { initialActionState } from "@/lib/action-state";

export function InviteCodeControls({ owner, code }: { owner: boolean; code: string }) {
  const [state, action, pending] = useActionState(regenerateInviteCode, initialActionState);
  const [feedback, setFeedback] = useState("");
  return <div><button type="button" className="mt-2 rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold" onClick={async () => {
    try { await navigator.clipboard.writeText(code); setFeedback("Copied"); }
    catch { setFeedback("Select the code above to copy it."); }
    setTimeout(() => setFeedback(""), 2500);
  }}>{feedback || "Copy invite code"}</button>{owner && (
  <form action={action} className="mt-2">
    <button type="submit" disabled={pending} className="text-xs font-semibold text-[#d4f08a] underline underline-offset-2 disabled:opacity-50">{pending ? "Generating…" : "Generate a new code"}</button>
    {state.error && <p role="alert" className="mt-1 text-xs text-red-200">{state.error}</p>}
  </form>)}</div>;
}
