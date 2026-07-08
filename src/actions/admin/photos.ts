"use server";

import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin/session";
import {
  buildWebPathname,
  extractUploadIdFromHdUrl,
  isAllowedBlobUrl,
} from "@/lib/blob/photos";
import { requireAdminEnv } from "@/lib/env";
import { processPhotoVariants } from "@/lib/images/process-photo";
import { requirePrisma } from "@/lib/prisma";

export type PhotoActionState = {
  error?: string;
  success?: string;
};

const registerSchema = z.object({
  hdUrl: z.string().url(),
  categoria: z.string().trim().min(1).max(80),
});

const idsSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(200),
});

const updateCategorySchema = idsSchema.extend({
  categoria: z.string().trim().min(1).max(80),
});

async function guardAdmin(): Promise<PhotoActionState | null> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sessione non valida. Effettua di nuovo il login." };
  }
  return null;
}

export async function registerPhoto(
  _prev: PhotoActionState,
  formData: FormData
): Promise<PhotoActionState> {
  const denied = await guardAdmin();
  if (denied) return denied;

  const parsed = registerSchema.safeParse({
    hdUrl: formData.get("hdUrl"),
    categoria: formData.get("categoria"),
  });
  if (!parsed.success) {
    return { error: "Dati non validi." };
  }

  const { hdUrl, categoria } = parsed.data;

  if (!isAllowedBlobUrl(hdUrl)) {
    return { error: "URL immagine non consentito." };
  }

  const uploadId = extractUploadIdFromHdUrl(hdUrl);
  if (!uploadId) {
    return { error: "Percorso upload non valido." };
  }

  let env: ReturnType<typeof requireAdminEnv>;
  try {
    env = requireAdminEnv();
  } catch {
    return { error: "Configurazione storage mancante." };
  }

  try {
    const response = await fetch(hdUrl, { cache: "no-store" });
    if (!response.ok) {
      return { error: "Impossibile leggere l'immagine HD." };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) {
      return { error: "Il file caricato non è un'immagine." };
    }

    const inputBuffer = Buffer.from(await response.arrayBuffer());
    const variants = await processPhotoVariants(inputBuffer);

    const webPath = buildWebPathname(uploadId);
    const hdPath = `photos/${uploadId}/hd.jpg`;

    const [webBlob, hdBlob] = await Promise.all([
      put(webPath, variants.web, {
        access: "public",
        contentType: variants.webContentType,
        token: env.BLOB_READ_WRITE_TOKEN,
        addRandomSuffix: false,
      }),
      put(hdPath, variants.hd, {
        access: "public",
        contentType: variants.hdContentType,
        token: env.BLOB_READ_WRITE_TOKEN,
        addRandomSuffix: false,
      }),
    ]);

    await del(hdUrl, { token: env.BLOB_READ_WRITE_TOKEN });

    await requirePrisma().portfolioPhoto.create({
      data: {
        foto_web: webBlob.url,
        foto_hd: hdBlob.url,
        categoria,
      },
    });

    revalidatePath("/");
    revalidatePath("/portfolio");

    return { success: "Foto aggiunta al portfolio." };
  } catch {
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
    categoria: formData.get("categoria"),
  });
  if (!parsed.success) {
    return { error: "Dati non validi." };
  }

  const { ids: photoIds, categoria } = parsed.data;

  await requirePrisma().portfolioPhoto.updateMany({
    where: { id: { in: photoIds } },
    data: { categoria },
  });

  revalidatePath("/");
  revalidatePath("/portfolio");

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
  revalidatePath("/portfolio");

  return { success: `${photos.length} foto eliminate.` };
}
