import sharp from "sharp";
import {
  MAX_FILE_BYTES,
  type ImageUploadValidation,
} from "@/lib/admin/upload-validation";

const ALLOWED_SHARP_FORMATS = new Set(["jpeg", "png", "webp"]);

/** Verifica formato reale del buffer con sharp (solo server). */
export async function validateImageBuffer(
  buffer: Buffer
): Promise<ImageUploadValidation> {
  if (buffer.length === 0) {
    return { ok: false, error: "File vuoto." };
  }

  if (buffer.length > MAX_FILE_BYTES) {
    return { ok: false, error: "File troppo grande (max 50 MB)." };
  }

  try {
    const meta = await sharp(buffer).metadata();
    if (!meta.format || !ALLOWED_SHARP_FORMATS.has(meta.format)) {
      return {
        ok: false,
        error: "Formato non supportato. Usa JPEG, PNG o WebP.",
      };
    }

    const contentType =
      meta.format === "jpeg"
        ? "image/jpeg"
        : meta.format === "png"
          ? "image/png"
          : "image/webp";

    return { ok: true, contentType };
  } catch {
    return {
      ok: false,
      error:
        "Impossibile leggere l'immagine. Verifica formato e dimensione.",
    };
  }
}
