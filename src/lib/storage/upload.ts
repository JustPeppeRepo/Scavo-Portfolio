import {
  deleteObject,
  formatStorageError,
  putObject,
  type PutObjectResult,
} from "@/lib/storage/r2";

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

/** Elimina un oggetto storage (URL pubblico o key). Best-effort con log su failure. */
export async function deleteStorageObject(urlOrKey: string): Promise<boolean> {
  try {
    await deleteObject(urlOrKey);
    return true;
  } catch (error) {
    console.warn(
      "[storage] delete failed:",
      urlOrKey,
      formatStorageError(error)
    );
    return false;
  }
}
