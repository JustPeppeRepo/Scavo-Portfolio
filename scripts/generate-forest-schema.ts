/**
 * Genera .forestadmin-schema.json, forest-introspection.json e typings.ts.
 * Eseguire dopo ogni modifica a schema.prisma o al DB Neon.
 *
 * Richiede nel .env: DATABASE_URL, FOREST_AUTH_SECRET, FOREST_ENV_SECRET
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createAgent } from "@forestadmin/agent";
import {
  createSqlDataSource,
  introspect,
} from "@forestadmin/datasource-sql";

const DATABASE_URL = process.env.DATABASE_URL;
const FOREST_AUTH_SECRET = process.env.FOREST_AUTH_SECRET;
const FOREST_ENV_SECRET = process.env.FOREST_ENV_SECRET;

if (!DATABASE_URL || !FOREST_AUTH_SECRET || !FOREST_ENV_SECRET) {
  throw new Error(
    "Mancano DATABASE_URL, FOREST_AUTH_SECRET o FOREST_ENV_SECRET nel .env"
  );
}

const root = process.cwd();
const schemaPath = join(root, ".forestadmin-schema.json");
const introspectionPath = join(root, "forest-introspection.json");
const typingsPath = join(root, "typings.ts");

console.log("Introspection database...");
const introspection = await introspect(DATABASE_URL);
writeFileSync(introspectionPath, JSON.stringify(introspection, null, 2));
console.log(`Scritto ${introspectionPath}`);

const agent = createAgent({
  authSecret: FOREST_AUTH_SECRET,
  envSecret: FOREST_ENV_SECRET,
  isProduction: false,
  prefix: "",
  schemaPath,
  typingsPath,
  typingsMaxDepth: 5,
});

agent.addDataSource(createSqlDataSource(DATABASE_URL, { introspection }));

console.log("Generazione schema Forest...");
await agent.generateSchemaOnly();
console.log(`Scritto ${schemaPath}`);
console.log(`Scritto ${typingsPath}`);
console.log("Completato. Committa .forestadmin-schema.json e forest-introspection.json.");
