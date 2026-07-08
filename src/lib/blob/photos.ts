const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

/** Accetta solo URL HTTPS dello store Vercel Blob configurato. */
export function isAllowedBlobUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(BLOB_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
}

/** Estrae pathname sicuro per nuovi upload HD. */
export function buildHdUploadPathname(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const id = crypto.randomUUID();
  return `photos/uploads/${id}/hd.${safeExt}`;
}

export function buildWebPathname(uploadId: string): string {
  return `photos/${uploadId}/web.webp`;
}

/** Estrae l'ID upload dal pathname `photos/uploads/{id}/hd.*`. */
export function extractUploadIdFromHdUrl(url: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/\/photos\/uploads\/([^/]+)\/hd\./);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}
