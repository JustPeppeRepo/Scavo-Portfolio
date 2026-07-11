"use server";

import { z } from "zod";
import { persistCategoryCoverFromBuffer } from "@/lib/admin/persist-uploads";
import { storageUrlWithoutSearch, isAllowedStorageUrl } from "@/lib/r2";
import {
  categoryExists,
  ensureUniqueSlug,
} from "@/lib/categories";
import { CATEGORY_FIELD_LIMITS } from "@/lib/category-form";
import { getAdminSession } from "@/lib/admin/session";
import { requirePrisma } from "@/lib/prisma";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";
import { slugifyCategoryName } from "@/lib/slug";
import { deleteStorageObject } from "@/lib/storage/upload";

export type CategoryActionState = {
  error?: string;
  success?: string;
};

const nameSchema = z.string().trim().min(1).max(CATEGORY_FIELD_LIMITS.name);
const descriptionSchema = z.string().trim().max(CATEGORY_FIELD_LIMITS.description);
const pageDescriptionSchema = z
  .string()
  .trim()
  .max(CATEGORY_FIELD_LIMITS.pageDescription);

const createSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.default(""),
  pageDescription: pageDescriptionSchema.default(""),
});

const updateSchema = createSchema.extend({
  id: z.coerce.number().int().positive(),
  sortOrder: z.coerce
    .number()
    .int()
    .min(CATEGORY_FIELD_LIMITS.sortOrder.min)
    .max(CATEGORY_FIELD_LIMITS.sortOrder.max),
});

const deleteSchema = z.object({
  id: z.coerce.number().int().positive(),
});

async function revalidatePublicCategoryPaths(slug?: string, previousSlug?: string) {
  safeRevalidatePublicPaths({ slug, previousSlug, includeAdmin: true });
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

  if (category.coverUrl && isAllowedStorageUrl(category.coverUrl)) {
    await deleteStorageObject(storageUrlWithoutSearch(category.coverUrl));
  }

  await db.portfolioCategory.delete({ where: { id: category.id } });

  revalidatePublicCategoryPaths(category.slug);

  return { success: "Categoria eliminata." };
}

/** Preferire POST /api/admin/category-cover (multipart) dal client. */
export async function updateCategoryCover(
  _prev: CategoryActionState,
  formData: FormData
): Promise<CategoryActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "File copertina mancante." };
  }

  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "Categoria non valida." };
  }

  if (!(await categoryExists(categoryId))) {
    return { error: "Categoria non trovata." };
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  return persistCategoryCoverFromBuffer({ inputBuffer, categoryId });
}
