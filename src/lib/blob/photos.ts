const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const MAX_FETCH_BYTES = 50 * 1024 * 1024;

/** Estrae lo store id da un BLOB_READ_WRITE_TOKEN Vercel. */
export function extractBlobStoreId(readWriteToken: string): string | null {
  const token = readWriteToken.trim();
  if (!token.startsWith("vercel_blob_rw_")) return null;
  let rest = token.slice("vercel_blob_rw_".length);
  if (rest.startsWith("store_")) {
    rest = rest.slice("store_".length);
  }
  const secretSep = rest.indexOf("_");
  if (secretSep <= 0) return null;
  const storeId = rest.slice(0, secretSep);
  return storeId || null;
}

/** Verifica che il token Blob sia nel formato atteso (non placeholder). */
export function isValidBlobReadWriteToken(token: string): boolean {
  return extractBlobStoreId(token) !== null;
}

/** Estrae lo store id dall'hostname di un URL Blob pubblico. */
export function extractBlobStoreIdFromUrl(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    if (!host.endsWith(BLOB_HOST_SUFFIX)) return null;
    const storeId = host.slice(0, -BLOB_HOST_SUFFIX.length);
    return storeId || null;
  } catch {
    return null;
  }
}

/** Verifica che token e URL puntino allo stesso store Blob. */
export function blobStoreMatchesToken(url: string, token: string): boolean {
  const urlStore = extractBlobStoreIdFromUrl(url);
  const tokenStore = extractBlobStoreId(token);
  if (!urlStore || !tokenStore) return false;
  // Gli hostname Blob sono sempre lowercase; il token può avere maiuscole.
  return urlStore.toLowerCase() === tokenStore.toLowerCase();
}

export function buildHdPathname(uploadId: string, stagingUrl: string): string {
  try {
    const ext = new URL(stagingUrl).pathname.split(".").pop()?.toLowerCase();
    const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext ?? "")
      ? ext!
      : "jpg";
    return `photos/${uploadId}/hd.${safeExt}`;
  } catch {
    return `photos/${uploadId}/hd.jpg`;
  }
}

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

/** URL blob senza query/hash — utile per delete e confronti asset. */
export function blobUrlWithoutSearch(url: string): string {
  const parsed = new URL(url);
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
}

/** Confronta due URL blob ignorando query/hash. */
export function blobUrlsSameAsset(a: string, b: string): boolean {
  try {
    const left = new URL(a);
    const right = new URL(b);
    return left.origin === right.origin && left.pathname === right.pathname;
  } catch {
    return a === b;
  }
}

/** Aggiunge parametro versione per invalidare cache CDN/browser/Next Image. */
export function withBlobCacheBust(url: string, version: number = Date.now()): string {
  const parsed = new URL(url);
  parsed.searchParams.set("v", String(version));
  return parsed.toString();
}

/** MIME type affidabile per upload client Blob (Windows spesso lascia file.type vuoto). */
export function normalizeImageContentType(file: File): string {
  const type = file.type?.toLowerCase() ?? "";
  if (type === "image/jpg" || type === "image/pjpeg") return "image/jpeg";
  if (type === "image/jpeg" || type === "image/png" || type === "image/webp") {
    return type;
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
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
  filename: string,
  uploadId: string
): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  return `categories/${categoryId}/upload/${uploadId}/hd.${safeExt}`;
}

export function buildCategoryCoverPathname(categoryId: number): string {
  return `categories/${categoryId}/cover.webp`;
}

/** Rimuove lo slash iniziale da URL.pathname Blob. */
export function normalizeBlobPathname(pathname: string): string {
  return pathname.startsWith("/") ? pathname.slice(1) : pathname;
}

export function isCategoryCoverHdPathname(
  pathname: string,
  categoryId: number,
  uploadId?: string
): boolean {
  const normalized = normalizeBlobPathname(pathname);
  const pattern = new RegExp(`^categories/${categoryId}/upload/[^/]+/hd\\.`);
  if (!pattern.test(normalized)) return false;
  if (!uploadId) return true;
  return normalized.startsWith(
    `categories/${categoryId}/upload/${uploadId}/hd.`
  );
}

export function extractCategoryCoverUploadIdFromPathname(
  pathname: string
): string | null {
  const normalized = normalizeBlobPathname(pathname);
  const match = normalized.match(
    /^categories\/\d+\/upload\/([^/]+)\/hd\./
  );
  return match?.[1] ?? null;
}

/** Estrae l'ID upload copertina dall'URL blob. */
export function extractCategoryCoverUploadIdFromHdUrl(
  url: string
): string | null {
  try {
    return extractCategoryCoverUploadIdFromPathname(new URL(url).pathname);
  } catch {
    return null;
  }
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

const FETCH_RETRIES = 5;
const FETCH_RETRY_DELAY_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchBlobOnce(url: string): Promise<Buffer | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;

    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > MAX_FETCH_BYTES) return null;

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_FETCH_BYTES) return null;
    return buffer;
  } catch {
    return null;
  }
}

/** Scarica un blob con limite dimensione (retry breve post-upload). */
export async function fetchBlobWithLimit(url: string): Promise<Buffer | null> {
  for (let attempt = 0; attempt < FETCH_RETRIES; attempt++) {
    if (attempt > 0) await sleep(FETCH_RETRY_DELAY_MS);
    const buffer = await fetchBlobOnce(url);
    if (buffer) return buffer;
  }
  return null;
}
