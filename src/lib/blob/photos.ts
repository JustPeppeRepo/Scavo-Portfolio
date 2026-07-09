const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const MAX_FETCH_BYTES = 50 * 1024 * 1024;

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
export function buildHdUploadPathname(
  filename: string,
  uploadId?: string
): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const id = uploadId ?? crypto.randomUUID();
  return `photos/uploads/${id}/hd.${safeExt}`;
}

export function buildWebPathname(uploadId: string): string {
  return `photos/${uploadId}/web.webp`;
}

export function buildCategoryCoverHdPathname(
  categoryId: number,
  filename: string
): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  return `categories/${categoryId}/upload/hd.${safeExt}`;
}

export function buildCategoryCoverPathname(categoryId: number): string {
  return `categories/${categoryId}/cover.webp`;
}

export function isCategoryCoverHdPathname(
  pathname: string,
  categoryId: number
): boolean {
  return pathname.startsWith(`categories/${categoryId}/upload/hd.`);
}

/** Estrae l'ID upload dal pathname `photos/uploads/{id}/hd.*`. */
export function extractUploadIdFromPathname(pathname: string): string | null {
  const match = pathname.match(/\/photos\/uploads\/([^/]+)\/hd\./);
  return match?.[1] ?? null;
}

/** Estrae l'ID upload dall'URL blob. */
export function extractUploadIdFromHdUrl(url: string): string | null {
  try {
    return extractUploadIdFromPathname(new URL(url).pathname);
  } catch {
    return null;
  }
}

/** Scarica un blob con limite dimensione. */
export async function fetchBlobWithLimit(url: string): Promise<Buffer | null> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) return null;

  const length = Number(response.headers.get("content-length") ?? 0);
  if (length > MAX_FETCH_BYTES) return null;

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_FETCH_BYTES) return null;
  return buffer;
}
