import { connection } from "next/server";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { createHash, randomBytes } from "node:crypto";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(1)
    .max(72)
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72),
});

export const {
  handlers,
  auth: readSession,
  signIn,
  signOut,
} = NextAuth({
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET ? [Google] : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        remember: { label: "Remember me", type: "checkbox" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, name: true, email: true, passwordHash: true, sessionVersion: true },
        });

        if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          sessionVersion: user.sessionVersion,
          remember: credentials.remember === "yes",
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") return true;
      if (profile?.email_verified !== true || !user.email || !account.providerAccountId) return false;
      // Keep Google identities separate from existing password accounts.
      const id = "google_" + createHash("sha256").update(account.providerAccountId).digest("hex");
      const email = user.email.trim().toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (existing && existing.id !== id) return "/login?existing=1";
      const member = await prisma.user.upsert({
        where: { id },
        update: {},
        create: {
          id,
          email,
          name: user.name?.slice(0, 80) || email.split("@")[0],
          passwordHash: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
        },
        select: { id: true, sessionVersion: true, email: true },
      });
      if (member.email !== email) return false;
      user.id = member.id;
      user.sessionVersion = member.sessionVersion;
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = String(user.id);
        token.until = Date.now() + (user.remember ? 30 * 24 : 12) * 3600000;
        token.sessionVersion = user.sessionVersion;
      } else {
        if (typeof token.until === "number" && Date.now() >= token.until) return null;
        if (typeof token.id !== "string") return null;
        const current = await prisma.user.findUnique({
          where: { id: token.id },
          select: { sessionVersion: true },
        });
        if (!current || current.sessionVersion !== (token.sessionVersion ?? 0)) return null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
      }
      return session;
    },
  },
});

// Auth.js needs request-time randomness even when no session cookie exists.
export async function auth() {
  await connection();
  return readSession();
}
