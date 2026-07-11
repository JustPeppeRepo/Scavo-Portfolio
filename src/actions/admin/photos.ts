"use server";

import { z } from "zod";
import { persistPortfolioPhotoFromBuffer } from "@/lib/admin/persist-uploads";
import { getAdminSession } from "@/lib/admin/session";
import { requirePrisma } from "@/lib/prisma";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";
import { isAllowedStorageUrl } from "@/lib/r2";
import { deleteStorageObject } from "@/lib/storage/upload";

export type PhotoActionState = {
  error?: string;
  success?: string;
};

const idsSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(200),
});

const updateCategorySchema = idsSchema.extend({
  categoryId: z.coerce.number().int().positive(),
});

async function guardAdmin(): Promise<PhotoActionState | null> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sessione non valida. Effettua di nuovo il login." };
  }
  return null;
}

/** Preferire POST /api/admin/register-photo (multipart) dal client. */
export async function registerPhoto(
  _prev: PhotoActionState,
  formData: FormData
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "File mancante." };
  }

  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "Categoria non valida." };
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  return persistPortfolioPhotoFromBuffer({
    inputBuffer,
    filename: file.name,
    categoryId,
  });
}

export async function updatePhotoCategory(
  _prev: PhotoActionState,
  formData: FormData
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const idsRaw = formData.get("ids");
  const ids =
    typeof idsRaw === "string"
      ? idsRaw.split(",").map((v) => v.trim()).filter(Boolean)
      : [];

  const parsed = updateCategorySchema.safeParse({
    ids,
    categoryId: formData.get("categoryId"),
  });
  if (!parsed.success) {
    return { error: "Dati non validi." };
  }

  const { ids: photoIds, categoryId } = parsed.data;

  const category = await requirePrisma().portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) {
    return { error: "Categoria non valida." };
  }

  await requirePrisma().portfolioPhoto.updateMany({
    where: { id: { in: photoIds } },
    data: { categoryId },
  });

  safeRevalidatePublicPaths();

  return { success: `Categoria aggiornata per ${photoIds.length} foto.` };
}

export async function deletePhotos(
  _prev: PhotoActionState,
  formData: FormData
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const idsRaw = formData.get("ids");
  const ids =
    typeof idsRaw === "string"
      ? idsRaw.split(",").map((v) => v.trim()).filter(Boolean)
      : [];

  const parsed = idsSchema.safeParse({ ids });
  if (!parsed.success) {
    return { error: "Selezione non valida." };
  }

  const photos = await requirePrisma().portfolioPhoto.findMany({
    where: { id: { in: parsed.data.ids } },
    select: { id: true, foto_web: true, foto_hd: true },
  });

  const storageUrls = photos.flatMap((p) => [p.foto_web, p.foto_hd]);
  await Promise.all(
    storageUrls
      .filter((url) => isAllowedStorageUrl(url))
      .map((url) => deleteStorageObject(url))
  );

  await requirePrisma().portfolioPhoto.deleteMany({
    where: { id: { in: parsed.data.ids } },
  });

  safeRevalidatePublicPaths();

  return { success: `${photos.length} foto eliminate.` };
}
