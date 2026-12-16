"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <label className="block space-y-2 text-sm font-medium text-zinc-800">
        Your name
        <input
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={80}
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-800">
        Email address
        <input
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          maxLength={254}
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-800">
        Password
        <input
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
        <span className="block text-xs font-normal text-zinc-500">Use at least 8 characters.</span>
      </label>

      <label className="block space-y-2 text-sm font-medium text-zinc-800">
        Confirm password
        <input
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
      </label>

      {state.error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          {state.error}
        </p>
      )}

      <button
        className="flex w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
        type="submit"
        disabled={pending}
      >
        {pending ? "Creating your account…" : "Create account"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        Already have an account?{" "}
        <Link className="font-semibold text-emerald-800 hover:underline" href="/login">
          Log in
        </Link>
      </p>
    </form>
  );
}
