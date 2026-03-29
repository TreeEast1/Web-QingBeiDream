import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role?: string;
      roleLabel?: string;
    };
  }

  interface User {
    role?: string;
    roleLabel?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    roleLabel?: string;
  }
}

