import {
  MULTIPART_MAX_BYTES,
  shouldUsePresignedUpload,
} from "@/lib/admin/upload-validation";
import { normalizeImageContentType } from "@/lib/storage/photos";

export async function uploadCategoryCover(
  file: File,
  categoryId: number
): Promise<{ error?: string; success?: string }> {
  if (shouldUsePresignedUpload(file.size)) {
    const contentType = normalizeImageContentType(file);

    const presignResponse = await fetch("/api/admin/presign-category-cover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType,
        fileSize: file.size,
        categoryId,
      }),
    });

    const presign = (await presignResponse.json()) as {
      error?: string;
      uploadId?: string;
      sourceKey?: string;
      putUrl?: string;
      contentType?: string;
    };

    if (!presignResponse.ok || presign.error || !presign.putUrl || !presign.sourceKey) {
      return { error: presign.error ?? "Presign copertina fallito." };
    }

    const putResponse = await fetch(presign.putUrl, {
      method: "PUT",
      headers: { "Content-Type": presign.contentType ?? contentType },
      body: file,
    });

    if (!putResponse.ok) {
      return {
        error: `Upload diretto copertina fallito (${putResponse.status}). Verifica CORS su R2.`,
      };
    }

    const registerResponse = await fetch("/api/admin/category-cover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uploadId: presign.uploadId,
        sourceKey: presign.sourceKey,
        filename: file.name,
        categoryId,
      }),
    });

    return (await registerResponse.json()) as { error?: string; success?: string };
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("categoryId", String(categoryId));

  const response = await fetch("/api/admin/category-cover", {
    method: "POST",
    body: formData,
  });

  return (await response.json()) as { error?: string; success?: string };
}

export function multipartMaxLabelMb(): string {
  return String(Math.round(MULTIPART_MAX_BYTES / (1024 * 1024)));
}
