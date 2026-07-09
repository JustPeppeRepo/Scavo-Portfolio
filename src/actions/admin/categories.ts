"use server";

import { del } from "@vercel/blob";
import { z } from "zod";
import {
  buildCategoryCoverPathname,
  blobStoreMatchesToken,
  fetchBlobWithLimit,
  isAllowedBlobUrl,
  isCategoryCoverHdPathname,
} from "@/lib/blob/photos";
import { putImageBuffer } from "@/lib/blob/upload";
import {
  categoryExists,
  ensureUniqueSlug,
} from "@/lib/categories";
import { getAdminSession } from "@/lib/admin/session";
import { isProduction, requireAdminEnv } from "@/lib/env";
import { processCoverWeb } from "@/lib/images/process-photo";
import { requirePrisma } from "@/lib/prisma";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";
import { slugifyCategoryName } from "@/lib/slug";
import { createUploadToken, verifyUploadToken } from "@/lib/upload-token";

export type CategoryActionState = {
  error?: string;
  success?: string;
  uploadToken?: string;
};

const nameSchema = z.string().trim().min(1).max(80);
const descriptionSchema = z.string().trim().max(200);
const pageDescriptionSchema = z.string().trim().max(2000);

const createSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.default(""),
  pageDescription: pageDescriptionSchema.default(""),
});

const updateSchema = createSchema.extend({
  id: z.coerce.number().int().positive(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

const deleteSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const coverSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  hdUrl: z.string().url(),
  uploadId: z.string().uuid(),
  uploadToken: z.string().min(1),
});

const issueCoverTokenSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  uploadId: z.string().uuid(),
});

async function revalidatePublicCategoryPaths(slug?: string, previousSlug?: string) {
  safeRevalidatePublicPaths({ slug, previousSlug, includeAdmin: true });
}

function processingError(
  scope: string,
  error: unknown,
  fallback: string
): CategoryActionState {
  console.error(`[${scope}]`, error);
  if (isProduction) return { error: fallback };
  const detail = error instanceof Error ? error.message : String(error);
  return { error: `${fallback} (${detail})` };
}

async function guardAdmin(): Promise<CategoryActionState | null> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sessione non valida. Effettua di nuovo il login." };
  }
  return null;
}

export async function createCategory(
  _prev: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    pageDescription: formData.get("pageDescription") ?? "",
  });
  if (!parsed.success) return { error: "Dati categoria non validi." };

  const { name, description, pageDescription } = parsed.data;
  const db = requirePrisma();

  const existing = await db.portfolioCategory.findUnique({ where: { name } });
  if (existing) return { error: "Esiste già una categoria con questo nome." };

  const maxSort = await db.portfolioCategory.aggregate({
    _max: { sortOrder: true },
  });
  const slug = await ensureUniqueSlug(name);

  await db.portfolioCategory.create({
    data: {
      name,
      slug: slug || slugifyCategoryName(name) || "categoria",
      description,
      pageDescription,
      sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePublicCategoryPaths(slug || slugifyCategoryName(name) || "categoria");

  return { success: `Categoria "${name}" creata.` };
}

export async function updateCategory(
  _prev: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    pageDescription: formData.get("pageDescription") ?? "",
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) return { error: "Dati categoria non validi." };

  const { id, name, description, pageDescription, sortOrder } = parsed.data;
  const db = requirePrisma();

  const current = await db.portfolioCategory.findUnique({ where: { id } });
  if (!current) return { error: "Categoria non trovata." };

  const nameTaken = await db.portfolioCategory.findFirst({
    where: { name, NOT: { id } },
  });
  if (nameTaken) return { error: "Esiste già una categoria con questo nome." };

  const slug =
    name === current.name
      ? current.slug
      : await ensureUniqueSlug(name, id);

  await db.portfolioCategory.update({
    where: { id },
    data: { name, slug, description, pageDescription, sortOrder },
  });

  revalidatePublicCategoryPaths(slug, current.slug);

  return { success: "Categoria aggiornata." };
}

export async function deleteCategory(
  _prev: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const parsed = deleteSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return { error: "Categoria non valida." };

  const db = requirePrisma();
  const category = await db.portfolioCategory.findUnique({
    where: { id: parsed.data.id },
    include: { _count: { select: { photos: true } } },
  });
  if (!category) return { error: "Categoria non trovata." };
  if (category._count.photos > 0) {
    return {
      error: "Impossibile eliminare: la categoria contiene ancora delle foto.",
    };
  }

  if (category.coverUrl && isAllowedBlobUrl(category.coverUrl)) {
    try {
      const token = requireAdminEnv().BLOB_READ_WRITE_TOKEN;
      await del(category.coverUrl, { token });
    } catch {
      // best-effort
    }
  }

  await db.portfolioCategory.delete({ where: { id: category.id } });

  revalidatePublicCategoryPaths(category.slug);

  return { success: "Categoria eliminata." };
}

export async function issueCategoryCoverUploadToken(
  categoryId: number,
  uploadId: string
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const session = await getAdminSession();
  if (!session) return { error: "Sessione non valida." };

  const parsed = issueCoverTokenSchema.safeParse({ categoryId, uploadId });
  if (!parsed.success) return { error: "Parametri upload non validi." };

  if (!(await categoryExists(parsed.data.categoryId))) {
    return { error: "Categoria non trovata." };
  }

  return {
    uploadToken: createUploadToken(parsed.data.uploadId, session.user.id),
  };
}

export async function updateCategoryCover(
  _prev: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const session = await getAdminSession();
  if (!session) return { error: "Sessione non valida." };

  const parsed = coverSchema.safeParse({
    categoryId: formData.get("categoryId"),
    hdUrl: formData.get("hdUrl"),
    uploadId: formData.get("uploadId"),
    uploadToken: formData.get("uploadToken"),
  });
  if (!parsed.success) return { error: "Dati copertina non validi." };

  const { categoryId, hdUrl, uploadId, uploadToken } = parsed.data;

  if (!verifyUploadToken(uploadToken, uploadId, session.user.id)) {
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

  if (!blobStoreMatchesToken(hdUrl, env.BLOB_READ_WRITE_TOKEN)) {
    return {
      error:
        "Store Blob non allineato: verifica BLOB_READ_WRITE_TOKEN nel progetto Vercel.",
    };
  }

  const inputBuffer = await fetchBlobWithLimit(hdUrl);
  if (!inputBuffer) {
    return { error: "Impossibile leggere l'immagine." };
  }

  let web: Buffer;
  let contentType: "image/webp";
  try {
    ({ web, contentType } = await processCoverWeb(inputBuffer));
  } catch (error) {
    return processingError(
      "updateCategoryCover:sharp",
      error,
      "Impossibile elaborare la copertina. Verifica formato e dimensione."
    );
  }

  const coverPath = buildCategoryCoverPathname(categoryId);

  let coverBlob: Awaited<ReturnType<typeof putImageBuffer>>;
  try {
    coverBlob = await putImageBuffer(coverPath, web, {
      contentType,
      token: env.BLOB_READ_WRITE_TOKEN,
    });
  } catch (error) {
    return processingError(
      "updateCategoryCover:blob",
      error,
      "Errore Vercel Blob: verifica che lo store sia collegato al progetto e che BLOB_READ_WRITE_TOKEN sia valido."
    );
  }

  await del(hdUrl, { token: env.BLOB_READ_WRITE_TOKEN }).catch(() => undefined);

  if (category.coverUrl && isAllowedBlobUrl(category.coverUrl)) {
    await del(category.coverUrl, { token: env.BLOB_READ_WRITE_TOKEN }).catch(
      () => undefined
    );
  }

  try {
    await db.portfolioCategory.update({
      where: { id: categoryId },
      data: { coverUrl: coverBlob.url },
    });
  } catch (error) {
    try {
      await del(coverBlob.url, { token: env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // best-effort cleanup
    }
    return processingError(
      "updateCategoryCover:db",
      error,
      "Errore durante il salvataggio della copertina nel database."
    );
  }

  revalidatePublicCategoryPaths(category.slug);
  return { success: "Copertina aggiornata." };
}
