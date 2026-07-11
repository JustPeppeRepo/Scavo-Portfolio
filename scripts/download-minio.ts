/**
 * Scarica il binario MinIO nel progetto (.minio-bin/).
 * Uso: npm run minio:install
 */
import { chmodSync, createWriteStream, existsSync, mkdirSync } from "fs";
import { get } from "https";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const binDir = join(root, ".minio-bin");

const DOWNLOADS: Record<string, { url: string; filename: string }> = {
  win32: {
    url: "https://dl.min.io/server/minio/release/windows-amd64/minio.exe",
    filename: "minio.exe",
  },
  darwin: {
    url: "https://dl.min.io/server/minio/release/darwin-amd64/minio",
    filename: "minio",
  },
  linux: {
    url: "https://dl.min.io/server/minio/release/linux-amd64/minio",
    filename: "minio",
  },
};

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const follow = (target: string) => {
      get(target, (response) => {
        if (
          response.statusCode &&
          response.statusCode >= 300 &&
          response.statusCode < 400 &&
          response.headers.location
        ) {
          follow(response.headers.location);
          return;
        }
        if (response.statusCode !== 200) {
          reject(new Error(`Download fallito (${response.statusCode}): ${target}`));
          return;
        }
        const file = createWriteStream(dest);
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          resolve();
        });
        file.on("error", reject);
      }).on("error", reject);
    };
    follow(url);
  });
}

async function main(): Promise<void> {
  const platform = process.platform as keyof typeof DOWNLOADS;
  const spec = DOWNLOADS[platform];
  if (!spec) {
    console.error(`Piattaforma non supportata: ${platform}`);
    process.exit(1);
  }

  mkdirSync(binDir, { recursive: true });
  const dest = join(binDir, spec.filename);

  if (existsSync(dest)) {
    console.log(`MinIO già presente: ${dest}`);
    return;
  }

  console.log(`Download MinIO da ${spec.url} ...`);
  await downloadFile(spec.url, dest);

  if (platform !== "win32") {
    chmodSync(dest, 0o755);
  }

  console.log(`MinIO installato in ${dest}`);
  console.log("Avvia con: npm run minio");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
