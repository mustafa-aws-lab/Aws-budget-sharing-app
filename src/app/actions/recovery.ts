"use server";

import { randomBytes, createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { emailSchema, passwordSchema } from "@/lib/auth-validation";

type Result = { error: string } | { success: true } | null;
const unavailable = { error: "Password recovery is unavailable right now. Please try again later." };
const invalid = { error: "This link is invalid or has expired. Request a new link to try again." };

function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function requestReset(_: Result, form: FormData): Promise<Result> {
  const parsed = emailSchema.safeParse(form.get("email"));
  if (!parsed.success) return { error: "Enter a valid email address." };

  const { AUTH_URL, RESEND_API_KEY, RESET_EMAIL_FROM } = process.env;
  const preview = process.env.NODE_ENV === "development" && !RESEND_API_KEY;
  if (!preview && (!RESEND_API_KEY || !RESET_EMAIL_FROM || !AUTH_URL?.startsWith("https://"))) {
    return unavailable;
  }
  if (!(await checkRateLimit("recovery", parsed.data))) return { success: true };

  after(async () => {
    try {
      const token = randomBytes(32).toString("hex");
      const link = new URL("/reset-password", AUTH_URL || "http://localhost:" + process.env.PORT);
      link.hash = token;
      const result = await prisma.user.updateMany({
        where: { email: parsed.data },
        data: { resetDigest: digest(token), resetExpiresAt: new Date(Date.now() + 30 * 60_000) },
      });
      if (!result.count) return;

      const text = `Use this link within 30 minutes to reset your Homefolio password:\n\n${link}\n\nIf you didn't request this change, you can ignore this email.`;
      if (preview) {
        await writeFile(".next/reset-preview.txt", text, { mode: 0o600 });
        return;
      }
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ from: RESET_EMAIL_FROM, to: [parsed.data], subject: "Reset your Homefolio password", text }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) console.error("Reset email delivery failed", response.status);
    } catch {
      console.error("Could not prepare or deliver password reset email");
    }
  });
  return { success: true };
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const token = form.get("token");
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return invalid;
  const parsed = passwordSchema.safeParse(form.get("password"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (parsed.data !== form.get("confirmPassword")) return { error: "Passwords do not match." };
  if (!(await checkRateLimit("reset"))) return { error: "Too many attempts. Try again in 15 minutes." };

  const passwordHash = await bcrypt.hash(parsed.data, 12);
  // Consume the link and revoke existing sessions in the same conditional update.
  const result = await prisma.user.updateMany({
    where: { resetDigest: digest(token), resetExpiresAt: { gt: new Date() } },
    data: { passwordHash, resetDigest: null, resetExpiresAt: null, sessionVersion: { increment: 1 } },
  });
  return result.count ? { success: true } : invalid;
}
