"use client";

import { AuthField, AuthSubmit } from "@/app/auth-fields";
import { useActionState } from "react";

import { registerAction, requestRegistrationCode } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function RegisterForm({ verify }: { verify: boolean }) {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);

  const [code, send, sending] = useActionState(requestRegistrationCode, initialActionState);
  if (verify && !code.success)
    return (
      <form action={send} className="mt-6 space-y-4">
        <AuthField name="email" />
        <AuthSubmit pending={sending} error={code.error}>
          Send verification code
        </AuthSubmit>
      </form>
    );
  return (
    <form action={formAction} className="mt-7 space-y-4">
      <AuthField name="name" />
      {verify ? (
        <>
          <input type="hidden" name="email" value={code.success} />
          <label className="block text-sm">
            Enter the six-digit code sent to {code.success}
            <input
              name="code"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              required
              className="mt-2 w-full rounded-xl border p-3"
            />
          </label>
          <a className="block text-sm underline" href="/register">
            Request another code
          </a>
        </>
      ) : (
        <AuthField name="email" />
      )}
      <AuthField name="password" />
      <AuthField name="confirmPassword" />
      <AuthSubmit pending={pending} error={state.error}>
        Create account
      </AuthSubmit>
    </form>
  );
}
