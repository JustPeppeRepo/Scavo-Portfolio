import { unstable_cache } from "next/cache";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { requireStorageEnv } from "@/lib/data/env";
import { getR2BucketName, getS3Client } from "@/lib/storage/r2";
import { requirePrisma } from "@/lib/storage/prisma";
import { extractUploadIdFromPhotoUrl } from "@/lib/images/photos";

/** Quota storage gratuita Cloudflare R2 (piano Free). */
export const R2_FREE_STORAGE_BYTES = 10 * 1024 ** 3;

export const R2_USAGE_CACHE_TAG = "r2-bucket-usage";

const USAGE_CACHE_SECONDS = 120;

export type StorageUsage = {
  totalBytes: number;
  objectCount: number;
};

/** Stima usage da DB (zero operazioni R2). */
export async function getStorageUsageFromDb(): Promise<StorageUsage> {
  const db = requirePrisma();

  const [photoAgg, categoriesWithCover] = await Promise.all([
    db.portfolioPhoto.aggregate({
      _sum: { storageBytes: true },
      _count: { id: true },
    }),
    db.portfolioCategory.findMany({
      where: { coverUrl: { not: null } },
      select: { id: true, coverStorageBytes: true },
    }),
  ]);

  const photoBytes = photoAgg._sum.storageBytes ?? 0;
  const photoObjects = photoAgg._count.id * 2;
  const coverBytes = categoriesWithCover.reduce(
    (sum, category) => sum + category.coverStorageBytes,
    0
  );

  return {
    totalBytes: photoBytes + coverBytes,
    objectCount: photoObjects + categoriesWithCover.length,
  };
}

async function listAllBucketObjects(): Promise<
  Array<{ key: string; size: number }>
> {
  requireStorageEnv();

  const objects: Array<{ key: string; size: number }> = [];
  let continuationToken: string | undefined;

  do {
    const response = await getS3Client().send(
      new ListObjectsV2Command({
        Bucket: getR2BucketName(),
        ContinuationToken: continuationToken,
      })
    );

    for (const object of response.Contents ?? []) {
      if (!object.Key) continue;
      objects.push({ key: object.Key, size: object.Size ?? 0 });
    }

    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;
  } while (continuationToken);

  return objects;
}

/**
 * Legge R2 con LIST, allinea storageBytes nel DB e restituisce i totali reali.
 * Usare solo su richiesta esplicita (pulsante admin) — operazione Class A.
 */
export async function syncStorageUsageFromR2(): Promise<StorageUsage> {
  const objects = await listAllBucketObjects();
  const db = requirePrisma();

  const bytesByUploadId = new Map<string, number>();
  const bytesByCategoryId = new Map<number, number>();

  for (const { key, size } of objects) {
    const photoMatch = key.match(/^photos\/([^/]+)\//);
    if (photoMatch) {
      const uploadId = photoMatch[1];
      bytesByUploadId.set(
        uploadId,
        (bytesByUploadId.get(uploadId) ?? 0) + size
      );
      continue;
    }

    const coverMatch = key.match(/^categories\/(\d+)\/cover\.webp$/);
    if (coverMatch) {
      const categoryId = Number(coverMatch[1]);
      bytesByCategoryId.set(categoryId, size);
    }
  }

  const photos = await db.portfolioPhoto.findMany({
    select: { id: true, foto_web: true, storageBytes: true },
  });

  const photoUpdates = photos.flatMap((photo) => {
    const uploadId = extractUploadIdFromPhotoUrl(photo.foto_web);
    if (!uploadId) return [];
    const bytes = bytesByUploadId.get(uploadId);
    if (bytes === undefined || photo.storageBytes === bytes) return [];
    return [{ id: photo.id, storageBytes: bytes }];
  });

  if (photoUpdates.length > 0) {
    await db.$transaction(
      photoUpdates.map(({ id, storageBytes }) =>
        db.portfolioPhoto.update({ where: { id }, data: { storageBytes } })
      )
    );
  }

  const categories = await db.portfolioCategory.findMany({
    where: { coverUrl: { not: null } },
    select: { id: true, coverStorageBytes: true },
  });

  const categoryUpdates = categories.flatMap((category) => {
    const bytes = bytesByCategoryId.get(category.id);
    if (bytes === undefined || category.coverStorageBytes === bytes) return [];
    return [{ id: category.id, coverStorageBytes: bytes }];
  });

  if (categoryUpdates.length > 0) {
    await db.$transaction(
      categoryUpdates.map(({ id, coverStorageBytes }) =>
        db.portfolioCategory.update({
          where: { id },
          data: { coverStorageBytes },
        })
      )
    );
  }

  let totalBytes = 0;
  for (const { size } of objects) {
    totalBytes += size;
  }

  return {
    totalBytes,
    objectCount: objects.length,
  };
}

/** Usage da DB con cache 2 min; invalidare con refreshStorageUsageCache(). */
export async function getCachedStorageUsage(): Promise<StorageUsage> {
  return unstable_cache(
    getStorageUsageFromDb,
    ["r2-storage-usage-db-v1"],
    { revalidate: USAGE_CACHE_SECONDS, tags: [R2_USAGE_CACHE_TAG] }
  )();
}

/** @deprecated Usare getCachedStorageUsage — evita LIST automatiche. */
export async function getCachedBucketStorageUsage(): Promise<StorageUsage> {
  return getCachedStorageUsage();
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
