import { copy, put } from "@vercel/blob";

/** Sotto il limite indicato da Vercel per upload server-side affidabili. */
const MULTIPART_THRESHOLD_BYTES = 4 * 1024 * 1024;

type PutImageOptions = {
  contentType: string;
  token: string;
};

/** Carica un buffer immagine su Blob (multipart automatico sopra ~4 MB). */
export async function putImageBuffer(
  pathname: string,
  body: Buffer,
  options: PutImageOptions
) {
  return put(pathname, body, {
    access: "public",
    contentType: options.contentType,
    token: options.token,
    addRandomSuffix: false,
    allowOverwrite: true,
    multipart: body.byteLength >= MULTIPART_THRESHOLD_BYTES,
  });
}

/** Copia un blob già presente nello store (nessun re-upload dal server). */
export async function copyBlobToPath(
  fromUrl: string,
  toPathname: string,
  token: string
) {
  return copy(fromUrl, toPathname, {
    access: "public",
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}
