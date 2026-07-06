import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import express from "express";
import { createAgent } from "@forestadmin/agent";
import {
  createSqlDataSource,
  type SupportedIntrospection,
} from "@forestadmin/datasource-sql";
import { isProduction, requireForestEnv } from "@/lib/env";

type ForestGlobals = {
  forestExpress?: express.Application;
  forestStartPromise?: Promise<express.Application>;
};

const globalForForest = globalThis as typeof globalThis & ForestGlobals;

const SCHEMA_PATH = join(process.cwd(), ".forestadmin-schema.json");
const INTROSPECTION_PATH = join(process.cwd(), "forest-introspection.json");

function loadIntrospection(): SupportedIntrospection | undefined {
  if (!existsSync(INTROSPECTION_PATH)) return undefined;
  return JSON.parse(
    readFileSync(INTROSPECTION_PATH, "utf-8")
  ) as SupportedIntrospection;
}

async function startForestAgent(): Promise<express.Application> {
  const forestEnv = requireForestEnv();
  const app = express();

  const introspection = isProduction ? loadIntrospection() : undefined;

  const agent = createAgent({
    authSecret: forestEnv.FOREST_AUTH_SECRET,
    envSecret: forestEnv.FOREST_ENV_SECRET,
    isProduction,
    prefix: "",
    schemaPath: SCHEMA_PATH,
    skipSchemaUpdate: isProduction,
    instantCacheRefresh: false,
    typingsPath: isProduction ? null : join(process.cwd(), "typings.ts"),
    typingsMaxDepth: 5,
  });

  agent.addDataSource(
    createSqlDataSource(forestEnv.DATABASE_URL, {
      ...(introspection ? { introspection } : {}),
    })
  );

  agent.mountOnExpress(app);
  await agent.start();

  return app;
}

export async function ensureForestAgentStarted(): Promise<express.Application> {
  if (!globalForForest.forestStartPromise) {
    globalForForest.forestStartPromise = startForestAgent().then((app) => {
      globalForForest.forestExpress = app;
      return app;
    });
  }
  return globalForForest.forestStartPromise;
}
