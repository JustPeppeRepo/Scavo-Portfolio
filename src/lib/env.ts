import { z } from "zod";
import { normalizePgConnectionString } from "@/lib/database-url";

// DATABASE_URL è opzionale in dev: senza DB il sito usa le foto di esempio
// (vedi src/lib/photos.ts). Obbligatoria a runtime per Forest Admin.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  FOREST_ENV_SECRET: z.string().min(1).optional(),
  FOREST_AUTH_SECRET: z.string().min(1).optional(),
  FOREST_AGENT_PORT: z.coerce.number().default(3310),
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

export type ForestEnv = {
  DATABASE_URL: string;
  FOREST_ENV_SECRET: string;
  FOREST_AUTH_SECRET: string;
};

/** Env richieste dal route handler Forest (/forest). */
export function requireForestEnv(): ForestEnv {
  const { DATABASE_URL, FOREST_ENV_SECRET, FOREST_AUTH_SECRET } = env;
  if (!DATABASE_URL || !FOREST_ENV_SECRET || !FOREST_AUTH_SECRET) {
    throw new Error(
      "Forest Admin richiede DATABASE_URL, FOREST_ENV_SECRET e FOREST_AUTH_SECRET"
    );
  }
  return { DATABASE_URL, FOREST_ENV_SECRET, FOREST_AUTH_SECRET };
}
