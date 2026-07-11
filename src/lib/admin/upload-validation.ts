import {
  contentTypeFromFilename,
  normalizeImageContentType,
} from "@/lib/storage/photos";

/** Limite massimo file accettato (HD originale). */
export const MAX_FILE_BYTES = 50 * 1024 * 1024;

/** Oltre questa soglia l'upload passa da multipart Vercel a presigned PUT su R2. */
export const MULTIPART_MAX_BYTES = 4 * 1024 * 1024;

export const ALLOWED_IMAGE_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type ImageUploadInput = {
  size: number;
  type?: string;
  name: string;
};

export type ImageUploadValidation =
  | { ok: true; contentType: string }
  | { ok: false; error: string };

export function resolveImageContentType(input: ImageUploadInput): string {
  if (input.type?.trim()) {
    return normalizeImageContentType({
      type: input.type,
      name: input.name,
    } as File);
  }
  return contentTypeFromFilename(input.name);
}

export function validateImageUpload(
  input: ImageUploadInput
): ImageUploadValidation {
  if (input.size === 0) {
    return { ok: false, error: "File vuoto." };
  }

  if (input.size > MAX_FILE_BYTES) {
    return { ok: false, error: "File troppo grande (max 50 MB)." };
  }

  const contentType = resolveImageContentType(input);
  if (!ALLOWED_IMAGE_CONTENT_TYPES.has(contentType)) {
    return {
      ok: false,
      error: "Formato non supportato. Usa JPEG, PNG o WebP.",
    };
  }

  return { ok: true, contentType };
}

export function shouldUsePresignedUpload(fileSize: number): boolean {
  return fileSize > MULTIPART_MAX_BYTES;
}
