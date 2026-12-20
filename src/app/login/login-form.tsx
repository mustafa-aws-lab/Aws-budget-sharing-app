"use client";

import { AuthField, AuthSubmit } from "@/app/auth-fields";
import { useActionState } from "react";

import { loginAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <AuthField name="email" login />
      <AuthField name="password" login />
      <AuthSubmit pending={pending} error={state.error}>Sign in</AuthSubmit>
    </form>
  );
}
