"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, KeyRound, MailCheck } from "lucide-react";
import { AuthField, AuthSubmit } from "./auth-fields";
import { changePassword, requestReset } from "./actions/recovery";

export function RecoveryForm({ reset = false }: { reset?: boolean }) {
  const [state, submit, pending] = useActionState(reset ? changePassword : requestReset, null);
  const done = state && "success" in state;
  const Icon = done ? reset ? Check : MailCheck : KeyRound;
  return (
    <>
      <div className="mb-6 grid size-14 place-items-center rounded-2xl bg-[#edf5de] text-[#29513d]"><Icon /></div>
      <div aria-live="polite">
        <h2 className="font-serif text-[2.5rem] leading-tight tracking-[-.045em]">
          {done ? reset ? "Password updated" : "Check your inbox" : reset ? "Set a new password" : "Forgot password?"}
        </h2>
        <p className="mt-3 text-[15px] leading-6 text-[#607266]">
          {done ? reset ? "Sign in with your new password to continue." : "If an account matches that email, you’ll receive a link that expires in 30 minutes. Check your spam folder too."
            : reset ? "Choose a password with at least 8 characters." : "Enter the email you use for Homefolio and we’ll send you a link to reset your password."}
        </p>
      </div>
      {!done && (
        <form className="mt-8 space-y-5" action={(data) => {
          if (reset) data.set("token", window.location.hash.slice(1));
          submit(data);
        }}>
          {reset ? <><AuthField name="password" /><AuthField name="confirmPassword" /></> : <AuthField name="email" />}
          <AuthSubmit pending={pending} error={state?.error}>{reset ? "Update password" : "Send reset link"}</AuthSubmit>
        </form>
      )}
      {reset && !done && <Link className="mt-5 block text-center text-sm font-semibold text-[#38694f] hover:underline" href="/forgot-password">Request a new link</Link>}
      <Link href="/login" className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-[#315f49] hover:underline"><ArrowLeft size={16} /> Back to sign in</Link>
    </>
  );
}
