const MAX_FETCH_BYTES = 50 * 1024 * 1024;

export function buildWebPathname(uploadId: string): string {
  return `photos/${uploadId}/web.webp`;
}

export function buildHdPathname(uploadId: string, filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  return `photos/${uploadId}/hd.${safeExt === "jpeg" ? "jpg" : safeExt}`;
}

export function buildCategoryCoverPathname(categoryId: number): string {
  return `categories/${categoryId}/cover.webp`;
}

export function contentTypeFromFilename(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}

/** MIME type affidabile per upload (Windows spesso lascia file.type vuoto). */
export function normalizeImageContentType(file: File): string {
  const type = file.type?.toLowerCase() ?? "";
  if (type === "image/jpg" || type === "image/pjpeg") return "image/jpeg";
  if (type === "image/jpeg" || type === "image/png" || type === "image/webp") {
    return type;
  }
  return contentTypeFromFilename(file.name);
}

const FETCH_RETRIES = 5;
const FETCH_RETRY_DELAY_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchObjectOnce(url: string): Promise<Buffer | null> {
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

/** Scarica un oggetto con limite dimensione (retry breve post-upload). */
export async function fetchStorageObjectWithLimit(
  url: string
): Promise<Buffer | null> {
  for (let attempt = 0; attempt < FETCH_RETRIES; attempt++) {
    if (attempt > 0) await sleep(FETCH_RETRY_DELAY_MS);
    const buffer = await fetchObjectOnce(url);
    if (buffer) return buffer;
  }
  return null;
}
