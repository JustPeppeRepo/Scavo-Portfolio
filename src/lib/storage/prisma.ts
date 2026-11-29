import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env, isProduction } from "@/lib/data/env";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createClient(): PrismaClient | undefined {
  if (!env.DATABASE_URL) return undefined;
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    // Evita hang infiniti in dev se Neon non è raggiungibile dal locale.
    connectionTimeoutMillis: 5_000,
    max: 5,
  });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

// undefined quando DATABASE_URL non è configurata: il sito ripiega sulle
// foto di esempio (vedi src/lib/photos.ts).
export const prisma = globalForPrisma.prisma ?? createClient();

if (!isProduction && prisma) globalForPrisma.prisma = prisma;

/** Prisma obbligatorio per admin/auth; fallisce se DATABASE_URL manca. */
export function requirePrisma(): PrismaClient {
  if (!prisma) {
    throw new Error("DATABASE_URL non configurata");
  }
  return prisma;
}
