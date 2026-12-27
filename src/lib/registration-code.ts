import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "homefolio-registration";

function signature(email: string, code: string, expires: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("Missing AUTH_SECRET");
  return createHmac("sha256", secret)
    .update(JSON.stringify([cookieName, email, code, expires]))
    .digest("hex");
}

export async function sendCode(email: string) {
  const { RESEND_API_KEY, RESET_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !RESET_EMAIL_FROM) return false;
  const code = randomInt(100000, 1000000).toString();
  const expires = String(Date.now() + 600000);
  const value = expires + "." + signature(email, code, expires);
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: RESET_EMAIL_FROM,
      to: [email],
      subject: "Verify your Homefolio email",
      text: `Your Homefolio sign-up code is ${code}. It expires in 10 minutes. If you didn't request this code, ignore this email.`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!result.ok) return false;
  (await cookies()).set(cookieName, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return true;
}

export async function checkCode(email: string, code: string) {
  const jar = await cookies();
  const [expires, mac] = (jar.get(cookieName)?.value ?? "").split(".");
  if (
    !/^\d{13}$/.test(expires) ||
    Number(expires) <= Date.now() ||
    !/^[a-f0-9]{64}$/.test(mac) ||
    !/^\d{6}$/.test(code)
  )
    return false;
  const valid = timingSafeEqual(Buffer.from(mac), Buffer.from(signature(email, code, expires)));
  if (valid) jar.delete(cookieName);
  return valid;
}
