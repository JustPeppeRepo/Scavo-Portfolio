import {
  deleteObject,
  formatStorageError,
  putObject,
  type PutObjectResult,
} from "@/lib/r2";

export { formatStorageError };

type PutImageOptions = {
  contentType: string;
};

/** Carica un buffer immagine su R2/MinIO. */
export async function putImageBuffer(
  key: string,
  body: Buffer,
  options: PutImageOptions
): Promise<PutObjectResult> {
  return putObject(key, body, options.contentType);
}

/** Elimina un oggetto storage (URL pubblico o key). Best-effort. */
export async function deleteStorageObject(urlOrKey: string): Promise<void> {
  try {
    await deleteObject(urlOrKey);
  } catch {
    // best-effort cleanup
  }
}
