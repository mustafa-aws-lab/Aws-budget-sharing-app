"use client";

import { useId, useState } from "react";

import { Eye, EyeOff, LockKeyhole, Mail, UserRound, ArrowRight, LoaderCircle } from "lucide-react";

const fields = {
  name: ["Your name", "Full name", UserRound],
  email: ["Email address", "you@example.com", Mail],
  password: ["Password", "Enter your password", LockKeyhole],
  confirmPassword: ["Confirm password", "Repeat your password", LockKeyhole],
} as const;

export function AuthField({
  name,
  login = false,
  urdu = false,
}: {
  name: keyof typeof fields;
  login?: boolean;
  urdu?: boolean;
}) {
  const id = useId();
  const [strength, setStrength] = useState(0);
  const [visible, setVisible] = useState(false);
  const [label, placeholder, Icon] = fields[name];
  const secret = name === "password" || name === "confirmPassword";
  return (
    <div>
      {!login && (
        <label className="mb-2 block text-sm font-semibold" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="auth-input flex items-center rounded-xl border border-[#dce4dd] bg-[#fafbf8] px-4 text-[#667e6f] transition focus-within:border-[#548367] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#e7efe8]">
        <Icon size={18} aria-hidden />
        <input
          className="min-w-0 flex-1 px-3 py-3 text-base text-[#172a22] outline-none placeholder:text-[#78857e] focus-visible:outline-none"
          id={id}
          name={name}
          required
          type={secret && !visible ? "password" : name === "email" ? "email" : "text"}
          autoComplete={secret ? (login ? "current-password" : "new-password") : name}
          onChange={
            !login && name === "password"
              ? (e) => {
                  const value = e.target.value;
                  const predictable = /^(.)\1+$|^(password|qwerty|12345678)/i.test(value);
                  const variety = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((pattern) =>
                    pattern.test(value),
                  ).length;
                  setStrength(
                    !value
                      ? 0
                      : value.length < 8
                        ? 1
                        : predictable || value.length < 12
                          ? 2
                          : value.length >= 16 && variety >= 2
                            ? 4
                            : 3,
                  );
                }
              : undefined
          }
          placeholder={
            login ? " " : secret && !login && name === "password" ? "At least 8 characters" : placeholder
          }
          minLength={secret && !login ? 8 : undefined}
          maxLength={secret ? 72 : name === "email" ? 254 : 80}
        />
        {login && <label htmlFor={id}>{urdu ? (secret ? "پاس ورڈ" : "ای میل") : label}</label>}
        {secret && (
          <button
            type="button"
            className="-mr-3 grid size-11 cursor-pointer place-items-center rounded-lg hover:text-[#173d30]"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-controls={id}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {strength > 0 && (
        <div className="mt-2 text-xs text-[#365a49]" role="status">
          <progress
            aria-label="Estimated password strength"
            className="me-2 h-2 accent-[#315f49]"
            max={4}
            value={strength}
          />
          {["", "Too short", "Weak", "Moderate", "Stronger"][strength]}
        </div>
      )}
    </div>
  );
}

export function AuthSubmit({
  pending,
  error,
  children,
}: {
  pending: boolean;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-[#fff2ee] p-3 text-sm text-[#923e32]">
          {error}
        </p>
      )}
      <button
        type="submit"
        aria-busy={pending}
        disabled={pending}
        className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#1d4937] py-3.5 font-semibold text-white shadow-lg shadow-[#214b38]/15 transition hover:bg-[#123526] disabled:opacity-60"
      >
        {children}
        {pending ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : (
          <ArrowRight size={18} className="text-[#d4f08a] transition group-hover:translate-x-1" />
        )}
      </button>
    </>
  );
}
