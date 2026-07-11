import { z } from "zod";
import { normalizePgConnectionString } from "@/lib/database-url";
import { getR2BucketName, getS3Client } from "@/lib/r2";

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
});

// #region agent log
fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Debug-Session-Id": "66e97b",
  },
  body: JSON.stringify({
    sessionId: "66e97b",
    runId: "pre-fix",
    hypothesisId: "A",
    location: "src/lib/env.ts:pre-parse",
    message: "R2 env raw lengths before Zod parse",
    data: {
      phase: process.env.NEXT_PHASE ?? null,
      nodeEnv: process.env.NODE_ENV ?? null,
      r2BucketNameLen: process.env.R2_BUCKET_NAME?.length ?? null,
      r2PublicDomainLen: process.env.R2_PUBLIC_DOMAIN?.length ?? null,
      r2BucketNameDefined: process.env.R2_BUCKET_NAME !== undefined,
      r2PublicDomainDefined: process.env.R2_PUBLIC_DOMAIN !== undefined,
    },
    timestamp: Date.now(),
  }),
}).catch(() => {});
// #endregion

const parsed = envSchema.safeParse(process.env);

// #region agent log
fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Debug-Session-Id": "66e97b",
  },
  body: JSON.stringify({
    sessionId: "66e97b",
    runId: "pre-fix",
    hypothesisId: "A",
    location: "src/lib/env.ts:post-parse",
    message: "Zod env parse result",
    data: {
      success: parsed.success,
      hasR2BucketName: parsed.success ? Boolean(parsed.data.R2_BUCKET_NAME) : null,
      hasR2PublicDomain: parsed.success
        ? Boolean(parsed.data.R2_PUBLIC_DOMAIN)
        : null,
    },
    timestamp: Date.now(),
  }),
}).catch(() => {});
// #endregion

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
};

/** Env richieste dalle route admin (mutazioni DB). */
export function requireAdminEnv(): AdminEnv {
  const DATABASE_URL = process.env.DATABASE_URL ?? env.DATABASE_URL;
  if (!DATABASE_URL) {
    throw new Error("Admin richiede DATABASE_URL");
  }
  return { DATABASE_URL };
}

/** Verifica credenziali R2/MinIO per upload ed eliminazione file. */
export function requireStorageEnv(): void {
  getS3Client();
  getR2BucketName();
  if (isProduction && !isBuildPhase() && !env.R2_PUBLIC_DOMAIN?.trim()) {
    throw new Error("R2_PUBLIC_DOMAIN è obbligatorio in produzione");
  }
}

/** Validazione env obbligatorie all'avvio runtime in produzione. */
export function validateRuntimeEnv(): void {
  if (!isProduction || isBuildPhase()) return;

  getBetterAuthSecret();
  getBetterAuthUrl();
  requireAdminEnv();
  requireStorageEnv();
}
