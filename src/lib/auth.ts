import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getBetterAuthSecret, getBetterAuthUrl } from "@/lib/env";
import { requirePrisma } from "@/lib/prisma";

let authInstance: ReturnType<typeof betterAuth> | undefined;

export function getAuth(): ReturnType<typeof betterAuth> {
  if (!authInstance) {
    authInstance = betterAuth({
      secret: getBetterAuthSecret(),
      baseURL: getBetterAuthUrl(),
      database: prismaAdapter(requirePrisma(), {
        provider: "postgresql",
      }),
      emailAndPassword: {
        enabled: true,
        disableSignUp: true,
      },
      session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        cookieCache: {
          enabled: true,
          maxAge: 60 * 5,
        },
      },
      advanced: {
        useSecureCookies: process.env.NODE_ENV === "production",
      },
    }) as ReturnType<typeof betterAuth>;
  }
  return authInstance;
}