import { put } from "@vercel/blob";

type PutImageOptions = {
  contentType: string;
  token?: string;
};

function resolveBlobToken(explicit?: string): string {
  const token = (explicit ?? process.env.BLOB_READ_WRITE_TOKEN)?.trim();
  if (!token) {
    throw new Error("BLOB_READ_WRITE_TOKEN mancante");
  }
  return token;
}

/** Copia il buffer: su Vercel put() rifiuta ArrayBuffer/SharedArrayBuffer condivisi. */
function toPutBody(body: Buffer): Buffer {
  return Buffer.from(body);
}

/** Carica un buffer immagine su Blob. */
export async function putImageBuffer(
  pathname: string,
  body: Buffer,
  options: PutImageOptions
) {
  return put(pathname, toPutBody(body), {
    access: "public",
    contentType: options.contentType,
    token: resolveBlobToken(options.token),
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

/** Messaggio utile da errori @vercel/blob. */
export function formatBlobError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
