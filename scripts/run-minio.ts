/**
 * Avvia MinIO locale usando il binario in .minio-bin/
 * Uso: npm run minio
 */
import { spawn } from "child_process";
import { existsSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const binDir = join(root, ".minio-bin");
const dataDir = join(root, ".minio-data");

const binaryName = process.platform === "win32" ? "minio.exe" : "minio";
const binaryPath = join(binDir, binaryName);

if (!existsSync(binaryPath)) {
  console.error("MinIO non trovato. Esegui prima: npm run minio:install");
  process.exit(1);
}

mkdirSync(dataDir, { recursive: true });

const child = spawn(
  binaryPath,
  ["server", dataDir, "--console-address", ":9001"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      MINIO_ROOT_USER: process.env.R2_ACCESS_KEY_ID ?? "minioadmin",
      MINIO_ROOT_PASSWORD: process.env.R2_SECRET_ACCESS_KEY ?? "minioadmin",
    },
  }
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
