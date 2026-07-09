"use server";

import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin/session";
import {
  buildWebPathname,
  extractUploadIdFromHdUrl,
  fetchBlobWithLimit,
  isAllowedBlobUrl,
} from "@/lib/blob/photos";
import { requireAdminEnv } from "@/lib/env";
import { requirePrisma } from "@/lib/prisma";
import { createUploadToken, verifyUploadToken } from "@/lib/upload-token";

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
  if (!parsed.success) {
    return { error: "Dati non validi." };
  }

  const { hdUrl, categoryId, uploadId, uploadToken } = parsed.data;

  if (!verifyUploadToken(uploadToken, uploadId, session.user.id)) {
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
  if (!category) {
    return { error: "Categoria non valida." };
  }

  let env: ReturnType<typeof requireAdminEnv>;
  try {
    env = requireAdminEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  try {
    const inputBuffer = await fetchBlobWithLimit(hdUrl);
    if (!inputBuffer) {
      return { error: "Impossibile leggere l'immagine HD." };
    }

    const { processPhotoVariants } = await import("@/lib/images/process-photo");
    const variants = await processPhotoVariants(inputBuffer);

    const webPath = buildWebPathname(uploadId);
    const hdPath = `photos/${uploadId}/hd.jpg`;

    const [webBlob, hdBlob] = await Promise.all([
      put(webPath, variants.web, {
        access: "public",
        contentType: variants.webContentType,
        token: env.BLOB_READ_WRITE_TOKEN,
        addRandomSuffix: false,
        allowOverwrite: true,
      }),
      put(hdPath, variants.hd, {
        access: "public",
        contentType: variants.hdContentType,
        token: env.BLOB_READ_WRITE_TOKEN,
        addRandomSuffix: false,
        allowOverwrite: true,
      }),
    ]);

    await del(hdUrl, { token: env.BLOB_READ_WRITE_TOKEN }).catch(
      () => undefined
    );

    await requirePrisma().portfolioPhoto.create({
      data: {
        foto_web: webBlob.url,
        foto_hd: hdBlob.url,
        categoryId,
      },
    });

    revalidatePath("/");
    revalidatePath("/servizi");
    revalidatePath("/portfolio", "layout");

    return { success: "Foto aggiunta al portfolio." };
  } catch (error) {
    console.error("[registerPhoto]", error);
    try {
      await del(hdUrl, { token: env.BLOB_READ_WRITE_TOKEN });
    } catch {
      // best-effort cleanup
    }
    return { error: "Errore durante l'elaborazione della foto." };
  }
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

  revalidatePath("/");
  revalidatePath("/servizi");
  revalidatePath("/portfolio", "layout");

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

  revalidatePath("/");
  revalidatePath("/servizi");
  revalidatePath("/portfolio", "layout");

  return { success: `${photos.length} foto eliminate.` };
}
