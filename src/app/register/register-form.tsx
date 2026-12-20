"use client";

import { AuthField, AuthSubmit } from "@/app/auth-fields";
import { useActionState } from "react";

import { registerAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <AuthField name="name" />
      <AuthField name="email" />
      <AuthField name="password" />
      <AuthField name="confirmPassword" />
      <AuthSubmit pending={pending} error={state.error}>Create account</AuthSubmit>
    </form>
  );
}
