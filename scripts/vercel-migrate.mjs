import { execSync } from "node:child_process";

const env = process.env.VERCEL_ENV;

if (env === "production") {
  console.log("[migrate] Production deploy — applying migrations...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} else {
  console.log(
    `[migrate] Skipped (VERCEL_ENV=${env ?? "unset"} — migrations run only on production).`,
  );
}
