import { unstable_cache } from "next/cache";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { requireStorageEnv } from "@/lib/env";
import { getR2BucketName, getS3Client } from "@/lib/r2";

/** Quota storage gratuita Cloudflare R2 (piano Free). */
export const R2_FREE_STORAGE_BYTES = 10 * 1024 ** 3;

export const R2_USAGE_CACHE_TAG = "r2-bucket-usage";

const USAGE_CACHE_SECONDS = 120;

export type StorageUsage = {
  totalBytes: number;
  objectCount: number;
};

/** Somma dimensioni di tutti gli oggetti nel bucket R2/MinIO. */
export async function getBucketStorageUsage(): Promise<StorageUsage> {
  requireStorageEnv();

  let continuationToken: string | undefined;
  let totalBytes = 0;
  let objectCount = 0;

  do {
    const response = await getS3Client().send(
      new ListObjectsV2Command({
        Bucket: getR2BucketName(),
        ContinuationToken: continuationToken,
      })
    );

    for (const object of response.Contents ?? []) {
      totalBytes += object.Size ?? 0;
      objectCount += 1;
    }

    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;
  } while (continuationToken);

  return { totalBytes, objectCount };
}

/** Usage con cache 2 min; usa refreshStorageUsageCache() per invalidare. */
export async function getCachedBucketStorageUsage(): Promise<StorageUsage> {
  return unstable_cache(
    getBucketStorageUsage,
    ["r2-bucket-usage-v1"],
    { revalidate: USAGE_CACHE_SECONDS, tags: [R2_USAGE_CACHE_TAG] }
  )();
}

export function formatStorageBytes(bytes: number): string {
  if (bytes >= 1024 ** 3) {
    return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  }
  if (bytes >= 1024 ** 2) {
    return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function storageUsagePercent(totalBytes: number): number {
  return Math.min(100, (totalBytes / R2_FREE_STORAGE_BYTES) * 100);
}
