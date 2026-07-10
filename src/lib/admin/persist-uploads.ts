import { del } from "@vercel/blob";
import { z } from "zod";
import {
  blobUrlWithoutSearch,
  blobUrlsSameAsset,
  buildCategoryCoverPathname,
  buildWebPathname,
  extractUploadIdFromHdUrl,
  fetchBlobWithLimit,
  isAllowedBlobUrl,
  isCategoryCoverHdPathname,
  withBlobCacheBust,
} from "@/lib/blob/photos";
import { formatBlobError, putImageBuffer } from "@/lib/blob/upload";
import { requireAdminEnv } from "@/lib/env";
import { processCoverWeb, processPhotoWeb } from "@/lib/images/process-photo";
import { requirePrisma } from "@/lib/prisma";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";
import { verifyUploadToken } from "@/lib/upload-token";

export type PersistResult = { success: string } | { error: string };

function fail(scope: string, error: unknown, fallback: string): PersistResult {
  console.error(`[${scope}]`, error);
  const detail = formatBlobError(error);
  if (scope.endsWith(":blob")) {
    return { error: `${fallback} Dettaglio: ${detail}` };
  }
  return { error: `${fallback} (${detail})` };
}

const photoInputSchema = z.object({
  hdUrl: z.string().url(),
  categoryId: z.coerce.number().int().positive(),
  uploadId: z.string().uuid(),
  uploadToken: z.string().min(1),
  userId: z.string().min(1),
});

export async function persistPortfolioPhoto(
  raw: z.input<typeof photoInputSchema>
): Promise<PersistResult> {
  const parsed = photoInputSchema.safeParse(raw);
  if (!parsed.success) return { error: "Dati non validi." };

  const { hdUrl, categoryId, uploadId, uploadToken, userId } = parsed.data;

  if (!verifyUploadToken(uploadToken, uploadId, userId)) {
    return { error: "Token upload non valido o scaduto." };
  }

  if (!isAllowedBlobUrl(hdUrl)) {
    return { error: "URL immagine non consentito." };
  }

  const urlUploadId = extractUploadIdFromHdUrl(hdUrl);
  if (!urlUploadId || urlUploadId !== uploadId) {
    return { error: "Percorso upload non valido." };
  }

  const category = await requirePrisma().portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Categoria non valida." };

  let env: ReturnType<typeof requireAdminEnv>;
  try {
    env = requireAdminEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const inputBuffer = await fetchBlobWithLimit(hdUrl);
  if (!inputBuffer) {
    return { error: "Impossibile leggere l'immagine HD." };
  }

  let web: Buffer;
  let webContentType: "image/webp";
  try {
    ({ web, contentType: webContentType } = await processPhotoWeb(inputBuffer));
  } catch (error) {
    return fail(
      "persistPortfolioPhoto:sharp",
      error,
      "Impossibile elaborare l'immagine. Verifica formato e dimensione."
    );
  }

  let webBlob: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    webBlob = await putImageBuffer(buildWebPathname(uploadId), web, {
      contentType: webContentType,
      token: env.BLOB_READ_WRITE_TOKEN,
    });
  } catch (error) {
    return fail(
      "persistPortfolioPhoto:blob",
      error,
      "Errore Vercel Blob durante il salvataggio della versione web."
    );
  }

  try {
    await requirePrisma().portfolioPhoto.create({
      data: {
        foto_web: webBlob.url,
        foto_hd: hdUrl,
        categoryId,
      },
    });
  } catch (error) {
    try {
      await del(webBlob.url, { token: env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // best-effort cleanup
    }
    return fail(
      "persistPortfolioPhoto:db",
      error,
      "Errore durante il salvataggio nel database."
    );
  }

  safeRevalidatePublicPaths();
  return { success: "Foto aggiunta al portfolio." };
}

const coverInputSchema = z.object({
  hdUrl: z.string().url(),
  categoryId: z.coerce.number().int().positive(),
  uploadId: z.string().uuid(),
  uploadToken: z.string().min(1),
  userId: z.string().min(1),
});

export async function persistCategoryCover(
  raw: z.input<typeof coverInputSchema>
): Promise<PersistResult> {
  const parsed = coverInputSchema.safeParse(raw);
  if (!parsed.success) return { error: "Dati copertina non validi." };

  const { hdUrl, categoryId, uploadId, uploadToken, userId } = parsed.data;

  if (!verifyUploadToken(uploadToken, uploadId, userId)) {
    return { error: "Token upload non valido o scaduto." };
  }

  if (!isAllowedBlobUrl(hdUrl)) {
    return { error: "URL immagine non consentito." };
  }

  if (!isCategoryCoverHdPathname(new URL(hdUrl).pathname, categoryId, uploadId)) {
    return { error: "Percorso upload copertina non valido." };
  }

  let env: ReturnType<typeof requireAdminEnv>;
  try {
    env = requireAdminEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const db = requirePrisma();
  const category = await db.portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true, slug: true, coverUrl: true },
  });
  if (!category) return { error: "Categoria non trovata." };

  const inputBuffer = await fetchBlobWithLimit(hdUrl);
  if (!inputBuffer) {
    return { error: "Impossibile leggere l'immagine." };
  }

  let web: Buffer;
  let contentType: "image/webp";
  try {
    ({ web, contentType } = await processCoverWeb(inputBuffer));
  } catch (error) {
    return fail(
      "persistCategoryCover:sharp",
      error,
      "Impossibile elaborare la copertina. Verifica formato e dimensione."
    );
  }

  let coverBlob: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    coverBlob = await putImageBuffer(buildCategoryCoverPathname(categoryId), web, {
      contentType,
      token: env.BLOB_READ_WRITE_TOKEN,
    });
  } catch (error) {
    return fail(
      "persistCategoryCover:blob",
      error,
      "Errore Vercel Blob durante il salvataggio della copertina."
    );
  }

  await del(hdUrl, { token: env.BLOB_READ_WRITE_TOKEN }).catch(() => undefined);

  const previousCoverUrl = category.coverUrl
    ? blobUrlWithoutSearch(category.coverUrl)
    : null;
  const newCoverUrl = blobUrlWithoutSearch(coverBlob.url);

  if (
    previousCoverUrl &&
    isAllowedBlobUrl(previousCoverUrl) &&
    !blobUrlsSameAsset(previousCoverUrl, newCoverUrl)
  ) {
    await del(previousCoverUrl, { token: env.BLOB_READ_WRITE_TOKEN }).catch(
      () => undefined
    );
  }

  try {
    await db.portfolioCategory.update({
      where: { id: categoryId },
      data: { coverUrl: withBlobCacheBust(coverBlob.url) },
    });
  } catch (error) {
    try {
      await del(coverBlob.url, { token: env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // best-effort cleanup
    }
    return fail(
      "persistCategoryCover:db",
      error,
      "Errore durante il salvataggio della copertina nel database."
    );
  }

  safeRevalidatePublicPaths({ slug: category.slug, includeAdmin: true });
  return { success: "Copertina aggiornata." };
}
