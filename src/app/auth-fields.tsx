"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound, ArrowRight, LoaderCircle } from "lucide-react";

const fields = {
  name: ["Your name", "Full name", UserRound],
  email: ["Email address", "you@example.com", Mail],
  password: ["Password", "Enter your password", LockKeyhole],
  confirmPassword: ["Confirm password", "Repeat your password", LockKeyhole],
} as const;

export function AuthField({ name, login = false }: { name: keyof typeof fields; login?: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [label, placeholder, Icon] = fields[name];
  const secret = name === "password" || name === "confirmPassword";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        <label htmlFor={id}>{label}</label>
        {login && secret && <Link href="/forgot-password" className="text-[13px] text-[#38694f] underline-offset-4 hover:underline">Forgot password?</Link>}
      </div>
      <div className="auth-input flex items-center rounded-xl border border-[#dce4dd] bg-[#fafbf8] px-4 text-[#667e6f] transition focus-within:border-[#548367] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#e7efe8]">
        <Icon size={18} aria-hidden />
        <input
          className="min-w-0 flex-1 px-3 py-3 text-base text-[#172a22] outline-none placeholder:text-[#78857e] focus-visible:outline-none"
          id={id} name={name} required
          type={secret && !visible ? "password" : name === "email" ? "email" : "text"}
          autoComplete={secret ? login ? "current-password" : "new-password" : name}
          placeholder={secret && !login && name === "password" ? "At least 8 characters" : placeholder}
          minLength={secret && !login ? 8 : undefined}
          maxLength={secret ? 72 : name === "email" ? 254 : 80}
        />
        {secret && (
          <button type="button" className="-mr-3 grid size-11 cursor-pointer place-items-center rounded-lg hover:text-[#173d30]"
            aria-label={visible ? "Hide password" : "Show password"} aria-controls={id} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthSubmit({ pending, error, children }: { pending: boolean; error?: string | null; children: React.ReactNode }) {
  return (
    <>
      {error && <p role="alert" className="rounded-xl bg-[#fff2ee] p-3 text-sm text-[#923e32]">{error}</p>}
      <button type="submit" disabled={pending} className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#1d4937] py-3.5 font-semibold text-white shadow-lg shadow-[#214b38]/15 transition hover:bg-[#123526] disabled:opacity-60">
        {children}
        {pending ? <LoaderCircle size={18} className="animate-spin" /> : <ArrowRight size={18} className="text-[#d4f08a] transition group-hover:translate-x-1" />}
      </button>
    </>
  );
}
