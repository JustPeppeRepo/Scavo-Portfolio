import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getBetterAuthSecret, getBetterAuthUrl, isProduction } from "@/lib/data/env";
import { requirePrisma } from "@/lib/storage/prisma";

let authInstance: ReturnType<typeof betterAuth> | undefined;

export function getAuth(): ReturnType<typeof betterAuth> {
  if (!authInstance) {
    const baseURL = getBetterAuthUrl();
    authInstance = betterAuth({
      secret: getBetterAuthSecret(),
      baseURL,
      trustedOrigins: [baseURL],
      database: prismaAdapter(requirePrisma(), {
        provider: "postgresql",
      }),
      emailAndPassword: {
        enabled: true,
        disableSignUp: true,
      },
      session: {
        expiresIn: 60 * 60 * 48,
        updateAge: 60 * 60 * 12,
        cookieCache: {
          enabled: true,
          maxAge: 60 * 5,
        },
      },
      advanced: {
        useSecureCookies: isProduction,
        defaultCookieAttributes: {
          httpOnly: true,
          secure: isProduction,
          sameSite: "lax",
          path: "/",
        },
      },
    }) as ReturnType<typeof betterAuth>;
  }
  return authInstance;
}
