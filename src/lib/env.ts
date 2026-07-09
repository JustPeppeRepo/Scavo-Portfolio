import { z } from "zod";
import { normalizePgConnectionString } from "@/lib/database-url";

// DATABASE_URL è opzionale in dev: senza DB il sito usa le foto di esempio
// (vedi src/lib/photos.ts). Obbligatoria per admin e Better Auth.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  BETTER_AUTH_SECRET: z.string().min(32).optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
  BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Variabili d'ambiente non valide: ${JSON.stringify(z.treeifyError(parsed.error))}`
  );
}

const rawEnv = parsed.data;

export const env = {
  ...rawEnv,
  DATABASE_URL: rawEnv.DATABASE_URL
    ? normalizePgConnectionString(rawEnv.DATABASE_URL)
    : undefined,
};
export const isProduction = env.NODE_ENV === "production";

const DEV_AUTH_SECRET =
  "dev-only-better-auth-secret-32chars-minimum-length";

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/** Secret per Better Auth; in produzione runtime deve essere impostato in env. */
export function getBetterAuthSecret(): string {
  if (env.BETTER_AUTH_SECRET) return env.BETTER_AUTH_SECRET;
  if (isProduction && !isBuildPhase()) {
    throw new Error("BETTER_AUTH_SECRET è obbligatorio in produzione");
  }
  return DEV_AUTH_SECRET;
}

/** URL base dell'app per Better Auth. */
export function getBetterAuthUrl(): string {
  if (env.BETTER_AUTH_URL) return env.BETTER_AUTH_URL;
  if (isProduction && !isBuildPhase()) {
    throw new Error("BETTER_AUTH_URL è obbligatorio in produzione");
  }
  return env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export type AdminEnv = {
  DATABASE_URL: string;
  BLOB_READ_WRITE_TOKEN: string;
};

/** Env richieste dalle route admin (upload, mutazioni). */
export function requireAdminEnv(): AdminEnv {
  const DATABASE_URL = process.env.DATABASE_URL ?? env.DATABASE_URL;
  const BLOB_READ_WRITE_TOKEN = (
    process.env.BLOB_READ_WRITE_TOKEN ?? env.BLOB_READ_WRITE_TOKEN
  )?.trim();
  if (!DATABASE_URL || !BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Admin richiede DATABASE_URL e BLOB_READ_WRITE_TOKEN"
    );
  }
  return { DATABASE_URL, BLOB_READ_WRITE_TOKEN };
}

/** Validazione env obbligatorie all'avvio runtime in produzione. */
export function validateRuntimeEnv(): void {
  if (!isProduction || isBuildPhase()) return;

  getBetterAuthSecret();
  getBetterAuthUrl();
  requireAdminEnv();
}
