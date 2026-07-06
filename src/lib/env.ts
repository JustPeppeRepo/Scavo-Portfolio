import { z } from "zod";

// DATABASE_URL è opzionale: senza DB il sito usa le foto di esempio
// (vedi src/lib/fallback-photos.ts) così la pagina funziona anche prima
// di configurare Neon.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // Forest Admin (solo per scripts/forest-agent.ts, dalla dashboard Forest)
  FOREST_ENV_SECRET: z.string().min(1).optional(),
  FOREST_AUTH_SECRET: z.string().min(1).optional(),
  FOREST_AGENT_PORT: z.coerce.number().default(3310),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Variabili d'ambiente non valide: ${JSON.stringify(z.treeifyError(parsed.error))}`
  );
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";
