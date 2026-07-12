import {
  buildPublicObjectUrl,
  isAllowedStorageUrl,
  getObjectBuffer,
  normalizeObjectKey,
  objectExists,
  storageUrlWithoutSearch,
  storageUrlsSameAsset,
  withStorageCacheBust,
} from "@/lib/r2";
import {
  buildCategoryCoverPathname,
  buildCoverSourcePathname,
  buildHdPathname,
  buildWebPathname,
  contentTypeFromFilename,
} from "@/lib/storage/photos";
import {
  deleteStorageObject,
  formatStorageError,
  putImageBuffer,
} from "@/lib/storage/upload";
import { revalidateTag } from "next/cache";
import { requireStorageEnv } from "@/lib/env";
import { validateImageBuffer } from "@/lib/admin/upload-buffer-validation";
import { processCoverWeb, processPhotoWeb } from "@/lib/images/process-photo";
import { requirePrisma } from "@/lib/prisma";
import { R2_USAGE_CACHE_TAG } from "@/lib/storage/usage";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";

export type PersistResult = { success: string } | { error: string };

function bumpStorageUsageCache(): void {
  try {
    revalidateTag(R2_USAGE_CACHE_TAG, { expire: 0 });
  } catch {
    // best-effort
  }
}

function fail(scope: string, error: unknown, fallback: string): PersistResult {
  console.error(`[${scope}]`, error);
  const detail = formatStorageError(error);
  if (scope.endsWith(":storage")) {
    return { error: `${fallback} Dettaglio: ${detail}` };
  }
  return { error: `${fallback} (${detail})` };
}

export async function persistPortfolioPhotoFromBuffer(input: {
  inputBuffer: Buffer;
  filename: string;
  categoryId: number;
}): Promise<PersistResult> {
  const { inputBuffer, filename, categoryId } = input;

  try {
    requireStorageEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const category = await requirePrisma().portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Categoria non valida." };

  const bufferValidation = await validateImageBuffer(inputBuffer);
  if (!bufferValidation.ok) {
    return { error: bufferValidation.error };
  }

  const uploadId = crypto.randomUUID();
  const hdKey = buildHdPathname(uploadId, filename);
  const webKey = buildWebPathname(uploadId);
  const hdContentType = contentTypeFromFilename(filename);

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

  let hdUploaded: Awaited<ReturnType<typeof putImageBuffer>>;
  let webUploaded: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    hdUploaded = await putImageBuffer(hdKey, inputBuffer, {
      contentType: hdContentType,
    });
    try {
      webUploaded = await putImageBuffer(webKey, web, {
        contentType: webContentType,
      });
    } catch (error) {
      await deleteStorageObject(hdUploaded.url);
      throw error;
    }
  } catch (error) {
    return fail(
      "persistPortfolioPhoto:storage",
      error,
      "Errore storage durante il salvataggio."
    );
  }

  try {
    await requirePrisma().portfolioPhoto.create({
      data: {
        foto_web: webUploaded.url,
        foto_hd: hdUploaded.url,
        categoryId,
      },
    });
  } catch (error) {
    await deleteStorageObject(hdUploaded.url);
    await deleteStorageObject(webUploaded.url);
    return fail(
      "persistPortfolioPhoto:db",
      error,
      "Errore durante il salvataggio nel database."
    );
  }

  safeRevalidatePublicPaths();
  bumpStorageUsageCache();
  return { success: "Foto aggiunta al portfolio." };
}

/** Completa la registrazione dopo upload HD presigned diretto su R2. */
export async function persistPortfolioPhotoFromHdKey(input: {
  uploadId: string;
  hdKey: string;
  filename: string;
  categoryId: number;
}): Promise<PersistResult> {
  const { uploadId, hdKey, filename, categoryId } = input;

  try {
    requireStorageEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const expectedHdKey = buildHdPathname(uploadId, filename);
  if (normalizeObjectKey(hdKey) !== expectedHdKey) {
    return { error: "Key HD non valida." };
  }

  const category = await requirePrisma().portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Categoria non valida." };

  if (!(await objectExists(expectedHdKey))) {
    return {
      error: "File HD non trovato su storage. Ripeti l'upload.",
    };
  }

  const inputBuffer = await getObjectBuffer(expectedHdKey);
  if (!inputBuffer) {
    return { error: "Impossibile leggere il file HD dallo storage." };
  }

  const bufferValidation = await validateImageBuffer(inputBuffer);
  if (!bufferValidation.ok) {
    await deleteStorageObject(expectedHdKey);
    return { error: bufferValidation.error };
  }

  const webKey = buildWebPathname(uploadId);

  let web: Buffer;
  let webContentType: "image/webp";
  try {
    ({ web, contentType: webContentType } = await processPhotoWeb(inputBuffer));
  } catch (error) {
    await deleteStorageObject(expectedHdKey);
    return fail(
      "persistPortfolioPhoto:sharp",
      error,
      "Impossibile elaborare l'immagine. Verifica formato e dimensione."
    );
  }

  let webUploaded: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    webUploaded = await putImageBuffer(webKey, web, {
      contentType: webContentType,
    });
  } catch (error) {
    await deleteStorageObject(expectedHdKey);
    return fail(
      "persistPortfolioPhoto:storage",
      error,
      "Errore storage durante il salvataggio della versione web."
    );
  }

  const hdUrl = buildPublicObjectUrl(expectedHdKey);

  try {
    await requirePrisma().portfolioPhoto.create({
      data: {
        foto_web: webUploaded.url,
        foto_hd: hdUrl,
        categoryId,
      },
    });
  } catch (error) {
    await deleteStorageObject(expectedHdKey);
    await deleteStorageObject(webUploaded.url);
    return fail(
      "persistPortfolioPhoto:db",
      error,
      "Errore durante il salvataggio nel database."
    );
  }

  safeRevalidatePublicPaths();
  bumpStorageUsageCache();
  return { success: "Foto aggiunta al portfolio." };
}

/** Completa copertina dopo upload sorgente presigned su R2. */
export async function persistCategoryCoverFromSourceKey(input: {
  categoryId: number;
  uploadId: string;
  sourceKey: string;
  filename: string;
}): Promise<PersistResult> {
  const { categoryId, uploadId, sourceKey, filename } = input;

  try {
    requireStorageEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const expectedKey = buildCoverSourcePathname(categoryId, uploadId, filename);
  if (normalizeObjectKey(sourceKey) !== expectedKey) {
    return { error: "Key sorgente copertina non valida." };
  }

  if (!(await objectExists(expectedKey))) {
    return {
      error: "File copertina non trovato su storage. Ripeti l'upload.",
    };
  }

  const inputBuffer = await getObjectBuffer(expectedKey);
  if (!inputBuffer) {
    return { error: "Impossibile leggere la copertina dallo storage." };
  }

  const bufferValidation = await validateImageBuffer(inputBuffer);
  if (!bufferValidation.ok) {
    await deleteStorageObject(expectedKey);
    return { error: bufferValidation.error };
  }

  const result = await persistCategoryCoverFromBuffer({ inputBuffer, categoryId });
  if ("success" in result) {
    await deleteStorageObject(expectedKey);
  }
  return result;
}

export async function persistCategoryCoverFromBuffer(input: {
  inputBuffer: Buffer;
  categoryId: number;
}): Promise<PersistResult> {
  const { inputBuffer, categoryId } = input;

  try {
    requireStorageEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const db = requirePrisma();
  const category = await db.portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true, slug: true, coverUrl: true },
  });
  if (!category) return { error: "Categoria non trovata." };

  const bufferValidation = await validateImageBuffer(inputBuffer);
  if (!bufferValidation.ok) {
    return { error: bufferValidation.error };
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

  const coverKey = buildCategoryCoverPathname(categoryId);
  const previousCoverUrl = category.coverUrl
    ? storageUrlWithoutSearch(category.coverUrl)
    : null;

  let coverUploaded: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    coverUploaded = await putImageBuffer(coverKey, web, { contentType });
  } catch (error) {
    return fail(
      "persistCategoryCover:storage",
      error,
      "Errore storage durante il salvataggio della copertina."
    );
  }

  const newCoverUrl = storageUrlWithoutSearch(coverUploaded.url);

  try {
    await db.portfolioCategory.update({
      where: { id: categoryId },
      data: { coverUrl: withStorageCacheBust(coverUploaded.url) },
    });
  } catch (error) {
    await deleteStorageObject(coverUploaded.url);
    return fail(
      "persistCategoryCover:db",
      error,
      "Errore durante il salvataggio della copertina nel database."
    );
  }

  if (
    previousCoverUrl &&
    isAllowedStorageUrl(previousCoverUrl) &&
    !storageUrlsSameAsset(previousCoverUrl, newCoverUrl)
  ) {
    await deleteStorageObject(previousCoverUrl);
  }

  safeRevalidatePublicPaths({ slug: category.slug, includeAdmin: true });
  bumpStorageUsageCache();
  return { success: "Copertina aggiornata." };
}
