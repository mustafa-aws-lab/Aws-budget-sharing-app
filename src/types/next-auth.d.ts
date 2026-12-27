import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    remember?: boolean;
    sessionVersion?: number;
    id: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    until?: number;
    sessionVersion?: number;
    id?: string;
  }
}
