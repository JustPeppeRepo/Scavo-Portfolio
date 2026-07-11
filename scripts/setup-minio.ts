/**
 * Crea il bucket MinIO e applica policy di lettura pubblica (solo dev).
 * Uso: npm run storage:setup
 * Richiede MinIO avviato e variabili R2_* nel .env
 */
import "dotenv/config";
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
} from "@aws-sdk/client-s3";
import { getR2BucketName, getS3Client } from "../src/lib/r2";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.error("storage:setup è solo per development (MinIO locale).");
    process.exit(1);
  }

  const client = getS3Client();
  const bucket = getR2BucketName();

  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
    console.log(`Bucket "${bucket}" già presente.`);
  } catch {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
    console.log(`Bucket "${bucket}" creato.`);
  }

  const policy = {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: { AWS: ["*"] },
        Action: ["s3:GetObject"],
        Resource: [`arn:aws:s3:::${bucket}/*`],
      },
    ],
  };

  await client.send(
    new PutBucketPolicyCommand({
      Bucket: bucket,
      Policy: JSON.stringify(policy),
    })
  );

  const publicDomain =
    process.env.R2_PUBLIC_DOMAIN?.trim() ??
    `http://127.0.0.1:9000/${bucket}`;

  console.log(`Policy lettura pubblica applicata.`);
  console.log(`R2_PUBLIC_DOMAIN consigliato: ${publicDomain}`);
}

main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Setup storage fallito."
  );
  console.error(
    "Verifica che MinIO sia avviato (npm run minio) e le variabili R2_* nel .env."
  );
  process.exit(1);
});
