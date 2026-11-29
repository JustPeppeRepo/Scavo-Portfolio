import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, isDevelopment } from "@/lib/data/env";

type R2StorageConfig = {
  client: S3Client;
  bucketName: string;
  publicDomain: string;
  uploadOrigin: string;
};

function requireEnvValue(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`${name} mancante`);
  }
  return trimmed;
}

function buildR2StorageConfig(): R2StorageConfig {
  const accessKeyId = requireEnvValue(
    "R2_ACCESS_KEY_ID",
    env.R2_ACCESS_KEY_ID
  );
  const secretAccessKey = requireEnvValue(
    "R2_SECRET_ACCESS_KEY",
    env.R2_SECRET_ACCESS_KEY
  );
  const bucketName = requireEnvValue("R2_BUCKET_NAME", env.R2_BUCKET_NAME);

  if (isDevelopment) {
    const endpoint =
      env.R2_ENDPOINT_LOCAL?.trim() ?? "http://127.0.0.1:9000";
    const publicDomain =
      env.R2_PUBLIC_DOMAIN?.trim() ??
      `${endpoint.replace(/\/$/, "")}/${bucketName}`;

    return {
      client: new S3Client({
        region: "us-east-1",
        endpoint,
        credentials: { accessKeyId, secretAccessKey },
        forcePathStyle: true,
      }),
      bucketName,
      publicDomain: publicDomain.replace(/\/$/, ""),
      uploadOrigin: endpoint.replace(/\/$/, ""),
    };
  }

  const accountId = requireEnvValue("R2_ACCOUNT_ID", env.R2_ACCOUNT_ID);
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  const publicDomain = requireEnvValue(
    "R2_PUBLIC_DOMAIN",
    env.R2_PUBLIC_DOMAIN
  ).replace(/\/$/, "");

  return {
    client: new S3Client({
      region: "auto",
      endpoint,
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucketName,
    publicDomain,
    uploadOrigin: endpoint,
  };
}

const globalForR2 = globalThis as unknown as {
  r2Storage?: R2StorageConfig;
};

function getR2StorageConfig(): R2StorageConfig {
  if (!globalForR2.r2Storage) {
    globalForR2.r2Storage = buildR2StorageConfig();
  }
  return globalForR2.r2Storage;
}

/** Client S3 ibrido: MinIO in development, Cloudflare R2 in production. */
export function getS3Client(): S3Client {
  return getR2StorageConfig().client;
}

/** Nome bucket configurato. */
export function getR2BucketName(): string {
  return getR2StorageConfig().bucketName;
}

/** Dominio pubblico configurato (senza slash finale). */
export function getR2PublicDomain(): string {
  return getR2StorageConfig().publicDomain;
}

/** Endpoint S3 per upload diretto (presigned PUT dal browser). */
export function getR2UploadOrigin(): string {
  return getR2StorageConfig().uploadOrigin;
}

/** Normalizza una object key (senza slash iniziale). */
export function normalizeObjectKey(key: string): string {
  return key.startsWith("/") ? key.slice(1) : key;
}

/** URL pubblico per una object key nel bucket. */
export function buildPublicObjectUrl(key: string): string {
  const { publicDomain } = getR2StorageConfig();
  return `${publicDomain}/${normalizeObjectKey(key)}`;
}

/** URL senza query/hash. */
export function storageUrlWithoutSearch(url: string): string {
  const parsed = new URL(url);
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
}

/** Confronta due URL ignorando query/hash. */
export function storageUrlsSameAsset(a: string, b: string): boolean {
  try {
    const left = new URL(a);
    const right = new URL(b);
    return left.origin === right.origin && left.pathname === right.pathname;
  } catch {
    return a === b;
  }
}

/** Accetta solo URL serviti dal dominio R2/MinIO configurato. */
export function isAllowedStorageUrl(url: string): boolean {
  try {
    const normalized = storageUrlWithoutSearch(url);
    const prefix = `${getR2PublicDomain()}/`;
    return normalized.startsWith(prefix);
  } catch {
    return false;
  }
}

/** Estrae object key da un URL pubblico del bucket. */
export function extractObjectKeyFromUrl(url: string): string | null {
  if (!isAllowedStorageUrl(url)) return null;
  const prefix = `${getR2PublicDomain()}/`;
  return normalizeObjectKey(storageUrlWithoutSearch(url).slice(prefix.length));
}

/** Aggiunge parametro versione per invalidare cache. */
export function withStorageCacheBust(
  url: string,
  version: number = Date.now()
): string {
  const parsed = new URL(url);
  parsed.searchParams.set("v", String(version));
  return parsed.toString();
}

function toUploadBody(body: Buffer): Buffer {
  return Buffer.from(body);
}

export type PutObjectResult = {
  key: string;
  url: string;
};

/** Carica un buffer su R2/MinIO. */
export async function putObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<PutObjectResult> {
  const normalizedKey = normalizeObjectKey(key);
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: getR2BucketName(),
      Key: normalizedKey,
      Body: toUploadBody(body),
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return { key: normalizedKey, url: buildPublicObjectUrl(normalizedKey) };
}

/** Elimina un oggetto per key o URL pubblico. */
export async function deleteObject(urlOrKey: string): Promise<void> {
  const key = urlOrKey.startsWith("http")
    ? extractObjectKeyFromUrl(urlOrKey)
    : normalizeObjectKey(urlOrKey);

  if (!key) return;

  await getS3Client().send(
    new DeleteObjectCommand({
      Bucket: getR2BucketName(),
      Key: key,
    })
  );
}

/** Verifica che un oggetto esista nel bucket. */
export async function objectExists(key: string): Promise<boolean> {
  try {
    await getS3Client().send(
      new HeadObjectCommand({
        Bucket: getR2BucketName(),
        Key: normalizeObjectKey(key),
      })
    );
    return true;
  } catch {
    return false;
  }
}

/** Scarica un oggetto dal bucket come Buffer. */
export async function getObjectBuffer(key: string): Promise<Buffer | null> {
  try {
    const response = await getS3Client().send(
      new GetObjectCommand({
        Bucket: getR2BucketName(),
        Key: normalizeObjectKey(key),
      })
    );
    if (!response.Body) return null;
    return Buffer.from(await response.Body.transformToByteArray());
  } catch {
    return null;
  }
}

/** URL presigned PUT per upload diretto browser → R2/MinIO. */
export async function createPresignedPutUrl(
  key: string,
  contentType: string,
  expiresInSec = 900
): Promise<string> {
  return getSignedUrl(
    getS3Client(),
    new PutObjectCommand({
      Bucket: getR2BucketName(),
      Key: normalizeObjectKey(key),
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
    { expiresIn: expiresInSec }
  );
}

/** Messaggio utile da errori storage. */
export function formatStorageError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
