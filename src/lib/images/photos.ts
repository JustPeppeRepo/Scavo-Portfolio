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

export function buildCoverSourcePathname(
  categoryId: number,
  uploadId: string,
  filename: string
): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  return `categories/${categoryId}/incoming/${uploadId}/source.${
    safeExt === "jpeg" ? "jpg" : safeExt
  }`;
}

/** Estrae uploadId da URL foto (photos/{uuid}/web.webp). */
export function extractUploadIdFromPhotoUrl(url: string): string | null {
  try {
    const match = new URL(url).pathname.match(/\/photos\/([^/]+)\//);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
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
