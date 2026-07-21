import { execSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { join } from "node:path";

const env = process.env.VERCEL_ENV;
const debugLogPath = join(process.cwd(), "debug-184fea.log");

function hostFromUrl(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return "invalid-url";
  }
}

function safeMigrateEnvSnapshot() {
  const databaseUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;
  const dbHost = hostFromUrl(databaseUrl);
  const directHost = hostFromUrl(directUrl);
  return {
    vercelEnv: env ?? "unset",
    hasDatabaseUrl: Boolean(databaseUrl),
    hasDirectUrl: Boolean(directUrl),
    databaseHost: dbHost,
    directHost: directHost,
    databaseIsPooler: Boolean(dbHost?.includes("-pooler")),
    directIsPooler: Boolean(directHost?.includes("-pooler")),
    prismaConfigUrlSource: directUrl ? "DIRECT_URL" : "DATABASE_URL",
  };
}

function agentLog(hypothesisId, message, data) {
  const payload = {
    sessionId: "184fea",
    runId: "pre-fix",
    hypothesisId,
    location: "scripts/vercel-migrate.mjs",
    message,
    data,
    timestamp: Date.now(),
  };
  const line = JSON.stringify(payload);
  console.log(`[agent-debug] ${line}`);
  try {
    appendFileSync(debugLogPath, `${line}\n`);
  } catch {
    // ignore local file write failures on Vercel
  }
  fetch("http://127.0.0.1:7524/ingest/19521400-b3b8-46fd-9f72-331e5eaf164b", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "184fea",
    },
    body: line,
  }).catch(() => {});
}

const snapshot = safeMigrateEnvSnapshot();

// #region agent log
agentLog("A", "migrate env snapshot before deploy", snapshot);
agentLog(
  "B",
  snapshot.databaseIsPooler
    ? "DATABASE_URL points at Neon pooler (advisory locks unreliable)"
    : "DATABASE_URL does not look like a pooler host",
  { databaseIsPooler: snapshot.databaseIsPooler, databaseHost: snapshot.databaseHost },
);
agentLog(
  "C",
  snapshot.hasDirectUrl
    ? "DIRECT_URL is present"
    : "DIRECT_URL missing — CLI will use DATABASE_URL",
  { hasDirectUrl: snapshot.hasDirectUrl, directHost: snapshot.directHost },
);
agentLog(
  "D",
  "Concurrent lock / cold-start possible if migrate still times out on direct host",
  {
    willRunMigrate: env === "production",
    note: "P1002 after reach = lock acquire timeout, not DNS failure",
  },
);
// #endregion

if (env === "production") {
  console.log("[migrate] Production deploy — applying migrations...");
  try {
    execSync("npx prisma migrate deploy", { stdio: "inherit" });
    // #region agent log
    agentLog("E", "migrate deploy succeeded", { ok: true });
    // #endregion
  } catch (error) {
    // #region agent log
    agentLog("E", "migrate deploy failed", {
      ok: false,
      status: error?.status ?? null,
      message: String(error?.message ?? error).slice(0, 300),
    });
    // #endregion
    throw error;
  }
} else {
  console.log(
    `[migrate] Skipped (VERCEL_ENV=${env ?? "unset"} — migrations run only on production).`,
  );
}
