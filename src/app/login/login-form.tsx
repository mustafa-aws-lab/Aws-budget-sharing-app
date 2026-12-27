"use client";

import Link from "next/link";
import { AuthField, AuthSubmit } from "@/app/auth-fields";
import { useActionState } from "react";

import { loginAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function LoginForm({ urdu = false }: { urdu?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <AuthField name="email" login urdu={urdu} />
      <AuthField name="password" login urdu={urdu} />
      <div className="login-options">
        <label>
          <input type="checkbox" name="remember" />
          {urdu ? "مجھے یاد رکھیں" : "Remember me"}
        </label>
        <Link href="/forgot-password">{urdu ? "پاس ورڈ بھول گئے؟" : "Forgot password?"}</Link>
      </div>
      <AuthSubmit pending={pending} error={state.error}>
        {urdu ? "لاگ اِن" : "Sign in"}
      </AuthSubmit>
    </form>
  );
}
