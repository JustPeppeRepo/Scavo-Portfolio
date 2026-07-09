import { createHmac } from "crypto";
import { extractBlobStoreId } from "@/lib/blob/photos";

type ClientTokenOptions = {
  pathname: string;
  allowedContentTypes: string[];
  maximumSizeInBytes: number;
  addRandomSuffix: boolean;
  allowOverwrite?: boolean;
  validUntil: number;
  multipart: boolean;
  tokenPayload?: string;
};

function signBlobPayload(payload: string, readWriteToken: string): string {
  return createHmac("sha256", readWriteToken).update(payload).digest("hex");
}

/** Genera un client token con store id estratto correttamente dal RW token. */
export function createBlobClientToken(
  readWriteToken: string,
  options: ClientTokenOptions
): string {
  const storeId = extractBlobStoreId(readWriteToken);
  if (!storeId) {
    throw new Error("BLOB_READ_WRITE_TOKEN non valido");
  }

  const payload = Buffer.from(
    JSON.stringify({
      pathname: options.pathname,
      allowedContentTypes: options.allowedContentTypes,
      maximumSizeInBytes: options.maximumSizeInBytes,
      addRandomSuffix: options.addRandomSuffix,
      ...(options.allowOverwrite !== undefined
        ? { allowOverwrite: options.allowOverwrite }
        : {}),
      validUntil: options.validUntil,
      multipart: options.multipart,
      tokenPayload: options.tokenPayload,
    })
  ).toString("base64");

  const securedKey = signBlobPayload(payload, readWriteToken);
  return `vercel_blob_client_${storeId}_${Buffer.from(
    `${securedKey}.${payload}`
  ).toString("base64")}`;
}
