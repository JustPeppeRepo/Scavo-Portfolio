/**
 * Agent standalone di Forest Admin.
 *
 * Nota: il pacchetto `@forestadmin/datasource-prisma` non esiste su npm.
 * Il connettore ufficiale per un DB Postgres gestito con Prisma è
 * `@forestadmin/datasource-sql`: introspetta il database e mappa
 * automaticamente la tabella `PortfolioPhoto` creata dalle migration Prisma.
 *
 * Avvio:  npm run forest
 * Env richieste (dashboard Forest Admin, onboarding "Node.js agent"):
 *   FOREST_ENV_SECRET, FOREST_AUTH_SECRET, DATABASE_URL
 */
import "dotenv/config";
import { createAgent } from "@forestadmin/agent";
import { createSqlDataSource } from "@forestadmin/datasource-sql";
import { env, isProduction } from "../src/lib/env.ts";

if (!env.DATABASE_URL || !env.FOREST_ENV_SECRET || !env.FOREST_AUTH_SECRET) {
  throw new Error(
    "Mancano DATABASE_URL, FOREST_ENV_SECRET o FOREST_AUTH_SECRET nel file .env"
  );
}

const agent = createAgent({
  authSecret: env.FOREST_AUTH_SECRET,
  envSecret: env.FOREST_ENV_SECRET,
  isProduction,
});

// La collection "PortfolioPhoto" viene mappata automaticamente
// dall'introspezione della tabella creata dalle migration Prisma.
agent.addDataSource(createSqlDataSource(env.DATABASE_URL));

await agent.mountOnStandaloneServer(env.FOREST_AGENT_PORT).start();

console.log(
  `Forest Admin agent in ascolto su http://localhost:${env.FOREST_AGENT_PORT}`
);
