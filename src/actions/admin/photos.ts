"use server";

import { del } from "@vercel/blob";
import { z } from "zod";
import { persistPortfolioPhoto } from "@/lib/admin/persist-uploads";
import { getAdminSession } from "@/lib/admin/session";
import { requireAdminEnv } from "@/lib/env";
import { requirePrisma } from "@/lib/prisma";
import { safeRevalidatePublicPaths } from "@/lib/revalidate-public";
import { isAllowedBlobUrl } from "@/lib/blob/photos";
import { createUploadToken } from "@/lib/upload-token";

export type PhotoActionState = {
  error?: string;
  success?: string;
  uploadToken?: string;
};

const registerSchema = z.object({
  hdUrl: z.string().url(),
  categoryId: z.coerce.number().int().positive(),
  uploadId: z.string().uuid(),
  uploadToken: z.string().min(1),
});

const issueTokenSchema = z.object({
  uploadId: z.string().uuid(),
});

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

export async function issueUploadToken(
  uploadId: string
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const session = await getAdminSession();
  if (!session) return { error: "Sessione non valida." };

  const parsed = issueTokenSchema.safeParse({ uploadId });
  if (!parsed.success) return { error: "ID upload non valido." };

  return {
    uploadToken: createUploadToken(parsed.data.uploadId, session.user.id),
  };
}

/** Preferire POST /api/admin/register-photo dal client. */
export async function registerPhoto(
  _prev: PhotoActionState,
  formData: FormData
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const session = await getAdminSession();
  if (!session) return { error: "Sessione non valida." };

  const parsed = registerSchema.safeParse({
    hdUrl: formData.get("hdUrl"),
    categoryId: formData.get("categoryId"),
    uploadId: formData.get("uploadId"),
    uploadToken: formData.get("uploadToken"),
  });
  if (!parsed.success) return { error: "Dati non validi." };

  return persistPortfolioPhoto({
    ...parsed.data,
    userId: session.user.id,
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

  let token: string;
  try {
    token = requireAdminEnv().BLOB_READ_WRITE_TOKEN;
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  const photos = await requirePrisma().portfolioPhoto.findMany({
    where: { id: { in: parsed.data.ids } },
    select: { id: true, foto_web: true, foto_hd: true },
  });

  const blobUrls = photos.flatMap((p) => [p.foto_web, p.foto_hd]);
  await Promise.all(
    blobUrls
      .filter((url) => isAllowedBlobUrl(url))
      .map((url) => del(url, { token }).catch(() => undefined))
  );

  await requirePrisma().portfolioPhoto.deleteMany({
    where: { id: { in: parsed.data.ids } },
  });

  safeRevalidatePublicPaths();

  return { success: `${photos.length} foto eliminate.` };
}
