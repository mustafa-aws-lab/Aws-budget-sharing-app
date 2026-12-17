"use client";

import { useActionState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { registerAction } from "@/app/actions/auth";
import { initialActionState } from "@/lib/action-state";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Your name
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-[15px] font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={80}
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Email address
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-[15px] font-normal text-[#172a22] outline-none transition placeholder:text-[#a0aaa3] hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          maxLength={254}
          required
        />
      </label>

      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Password
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-[15px] font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
        <span className="block text-xs font-normal text-[#829087]">Use at least 8 characters.</span>
      </label>

      <label className="block space-y-2 text-sm font-semibold text-[#344b3f]">
        Confirm password
        <input
          className="w-full rounded-xl border border-[#dce4dd] bg-[#fbfcfa] px-4 py-3 text-[15px] font-normal text-[#172a22] outline-none transition hover:border-[#b6c7ba] focus:border-[#548367] focus:bg-white focus:ring-4 focus:ring-[#e7efe8]"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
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
        {pending ? <><LoaderCircle size={18} className="animate-spin" /> Creating your account…</> : <>Create account <ArrowRight size={17} /></>}
      </button>
    </form>
  );
}
