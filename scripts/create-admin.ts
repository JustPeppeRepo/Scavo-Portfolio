/**
 * Crea l'unico utente admin (signup disabilitato in app).
 * Uso: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin:create
 */
import "dotenv/config";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { normalizePgConnectionString } from "../src/lib/storage/database-url";

async function main() {
  const DATABASE_URL = process.env.DATABASE_URL;
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
  const BETTER_AUTH_SECRET =
    process.env.BETTER_AUTH_SECRET ??
    "dev-only-better-auth-secret-32chars-minimum-length";
  const BETTER_AUTH_URL =
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";

  if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error(
      "Servono DATABASE_URL, ADMIN_EMAIL e ADMIN_PASSWORD nel .env"
    );
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: normalizePgConnectionString(DATABASE_URL),
  });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  const auth = betterAuth({
    secret: BETTER_AUTH_SECRET,
    baseURL: BETTER_AUTH_URL,
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: { enabled: true, disableSignUp: false },
  });

  const existing = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
  });

  if (existing) {
    console.log(`Utente admin già presente: ${ADMIN_EMAIL}`);
    await prisma.$disconnect();
    await pool.end();
    return;
  }

  const result = await auth.api.signUpEmail({
    body: {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      name: "Simona Scavo",
    },
  });

  if (!result.user) {
    console.error("Creazione admin fallita");
    process.exit(1);
  }

  console.log(`Admin creato: ${ADMIN_EMAIL}`);
  await prisma.$disconnect();
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
