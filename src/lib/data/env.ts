import { z } from "zod";
import { normalizePgConnectionString } from "@/lib/storage/database-url";

/** Vercel (e altri host) possono iniettare "" invece di omettere la variabile. */
function emptyToUndefined(value: unknown): unknown {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
}

function optionalNonEmptyString() {
  return z.preprocess(emptyToUndefined, z.string().min(1).optional());
}

function optionalUrl() {
  return z.preprocess(emptyToUndefined, z.string().url().optional());
}

// DATABASE_URL è opzionale in dev: senza DB il sito usa le foto di esempio
// (vedi src/lib/photos.ts). Obbligatoria per admin e Better Auth.
const envSchema = z.object({
  DATABASE_URL: optionalNonEmptyString(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  BETTER_AUTH_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(32).optional()
  ),
  BETTER_AUTH_URL: optionalUrl(),
  NEXT_PUBLIC_SITE_URL: optionalUrl(),
  R2_ACCOUNT_ID: optionalNonEmptyString(),
  R2_ACCESS_KEY_ID: optionalNonEmptyString(),
  R2_SECRET_ACCESS_KEY: optionalNonEmptyString(),
  R2_BUCKET_NAME: optionalNonEmptyString(),
  R2_ENDPOINT_LOCAL: optionalUrl(),
  R2_PUBLIC_DOMAIN: optionalNonEmptyString(),
  UPSTASH_REDIS_REST_URL: optionalUrl(),
  UPSTASH_REDIS_REST_TOKEN: optionalNonEmptyString(),
  GOOGLE_PLACES_API_KEY: optionalNonEmptyString(),
  GOOGLE_PLACES_ID: optionalNonEmptyString(),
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
export const isDevelopment = env.NODE_ENV === "development";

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
};

/** Env richieste dalle route admin (mutazioni DB). */
export function requireAdminEnv(): AdminEnv {
  if (!env.DATABASE_URL) {
    throw new Error("Admin richiede DATABASE_URL");
  }
  return { DATABASE_URL: env.DATABASE_URL };
}

/** Verifica credenziali R2/MinIO per upload ed eliminazione file. */
export function requireStorageEnv(): void {
  if (!env.R2_ACCESS_KEY_ID?.trim()) {
    throw new Error("R2_ACCESS_KEY_ID mancante");
  }
  if (!env.R2_SECRET_ACCESS_KEY?.trim()) {
    throw new Error("R2_SECRET_ACCESS_KEY mancante");
  }
  if (!env.R2_BUCKET_NAME?.trim()) {
    throw new Error("R2_BUCKET_NAME mancante");
  }
  if (isProduction && !isBuildPhase()) {
    if (!env.R2_PUBLIC_DOMAIN?.trim()) {
      throw new Error("R2_PUBLIC_DOMAIN è obbligatorio in produzione");
    }
    if (!env.R2_ACCOUNT_ID?.trim()) {
      throw new Error("R2_ACCOUNT_ID è obbligatorio in produzione");
    }
  }
}

/** Upstash Redis REST (rate limit distribuito); opzionale. */
export function getUpstashRedisRest(): {
  url: string;
  token: string;
} | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

/** Validazione env obbligatorie all'avvio runtime in produzione. */
export function validateRuntimeEnv(): void {
  if (!isProduction || isBuildPhase()) return;

  getBetterAuthSecret();
  getBetterAuthUrl();
  requireAdminEnv();
  requireStorageEnv();
}
