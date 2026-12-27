"use server";

import { checkCode, sendCode } from "@/lib/registration-code";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";
import { checkRateLimit } from "@/lib/rate-limit";

import { emailSchema, passwordSchema } from "@/lib/auth-validation";

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80, "Name is too long."),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

function firstIssueMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the information and try again.";
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function loginAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: firstIssueMessage(parsed.error) };
  if (!(await checkRateLimit("login", parsed.data.email)))
    return { error: "Too many sign-in attempts. Try again in 15 minutes." };

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      remember: formData.get("remember") === "on" ? "yes" : "no",
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email or password is incorrect." };
    }
    throw error;
  }

  return { error: "Unable to sign in. Please try again." };
}

export async function googleSignIn() {
  if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) return;
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function requestRegistrationCode(_: ActionState, data: FormData): Promise<ActionState> {
  const email = emailSchema.safeParse(data.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  if (process.env.VERIFY_REGISTRATION !== "true") return { error: "Verification is disabled." };
  if (!(await checkRateLimit("verification", email.data))) return { error: "Too many requests. Try again later." };
  if (!(await sendCode(email.data).catch(() => false)))
    return { error: "Unable to deliver a code. Please try again later." };
  return { error: null, success: email.data };
}

export async function registerAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return { error: firstIssueMessage(parsed.error) };
  if (!(await checkRateLimit("registration", parsed.data.email)))
    return { error: "Too many account creation attempts. Try again later." };

  if (
    process.env.VERIFY_REGISTRATION === "true" &&
    !(await checkCode(parsed.data.email, String(formData.get("code"))))
  ) {
    return { error: "The code is invalid or expired. Request a new code and try again." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { error: "An account with that email already exists. Try logging in." };
    }
    return { error: "We couldn't create your account. Please try again." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/onboarding",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Your account was created. Please log in to continue." };
    }
    throw error;
  }

  return { error: "Your account was created. Please log in to continue." };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
