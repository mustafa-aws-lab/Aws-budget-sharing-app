"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { loginAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Email address
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3.5 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Password
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3.5 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>

      {state.error && (
        <p className="rounded-xl border border-[#f4d5d0] bg-[#fff6f3] px-4 py-3 text-sm text-[#a3483d]" role="alert">
          {state.error}
        </p>
      )}

      <button
        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#214b38] px-4 py-3.5 font-semibold text-white shadow-lg shadow-[#214b38]/15 transition hover:-translate-y-0.5 hover:bg-[#173d30] disabled:cursor-wait disabled:opacity-60"
        type="submit"
        disabled={pending}
      >
        {pending ? <><LoaderCircle size={18} className="animate-spin" /> Signing you in…</> : <>Sign in <ArrowRight size={17} className="transition group-hover:translate-x-1" /></>}
      </button>
      <p className="flex items-center justify-center gap-2 text-xs text-[#829087]"><LockKeyhole size={13} /> Your household data stays private.</p>
    </form>
  );
}
