import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const windows = {
  login: { limit: 10, milliseconds: 15 * 60_000 },
  recovery: { limit: 5, milliseconds: 15 * 60_000 },
  reset: { limit: 10, milliseconds: 15 * 60_000 },
  verification: { limit: 4, milliseconds: 15 * 60_000 },
  registration: { limit: 5, milliseconds: 60 * 60_000 },
  join: { limit: 10, milliseconds: 15 * 60_000 },
} as const;

export async function checkRateLimit(action: keyof typeof windows, identity?: string) {
  const requestHeaders = await headers();
  const address = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? requestHeaders.get("x-real-ip") ?? "unknown";
  const rawKeys = [`${action}:ip:${address}`];
  if ((action === "recovery" || action === "verification") && identity) rawKeys.push(`${action}:email:${identity}`);
  if (identity) rawKeys.push(`${action}:identity:${address}:${identity.toLowerCase()}`);
  const keys = rawKeys.map((rawKey) => createHash("sha256").update(rawKey).digest("hex"));
  const window = windows[action];
  const now = new Date();
  const expiresAt = new Date(now.getTime() + window.milliseconds);
  const counts = await Promise.all(keys.map(async (key) => {
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimitBucket" ("key", "count", "expiresAt")
      VALUES (${key}, 1, ${expiresAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimitBucket"."expiresAt" <= ${now} THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
        "expiresAt" = CASE WHEN "RateLimitBucket"."expiresAt" <= ${now} THEN ${expiresAt} ELSE "RateLimitBucket"."expiresAt" END
      RETURNING "count"
    `;
    return rows[0]?.count ?? window.limit + 1;
  }));
  if (Math.random() < 0.01) await prisma.rateLimitBucket.deleteMany({ where: { expiresAt: { lte: now } } });
  return counts.every((count) => count <= window.limit);
}

export async function currentRequestIpKey() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? requestHeaders.get("x-real-ip") ?? "unknown";
}
