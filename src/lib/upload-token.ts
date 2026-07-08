import { createHmac, timingSafeEqual } from "crypto";
import { getBetterAuthSecret } from "@/lib/env";

const TOKEN_TTL_MS = 60 * 60 * 1000;

function sign(payload: string): string {
  return createHmac("sha256", getBetterAuthSecret()).update(payload).digest("hex");
}

/** Token firmato che lega uploadId + userId (valido 1h). */
export function createUploadToken(uploadId: string, userId: string): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${uploadId}:${userId}:${expiresAt}`;
  return `${payload}:${sign(payload)}`;
}

export function verifyUploadToken(
  token: string,
  uploadId: string,
  userId: string
): boolean {
  const parts = token.split(":");
  if (parts.length !== 4) return false;

  const [tokenUploadId, tokenUserId, expiresRaw, signature] = parts;
  if (tokenUploadId !== uploadId || tokenUserId !== userId) return false;

  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${tokenUploadId}:${tokenUserId}:${expiresRaw}`;
  const expected = sign(payload);

  try {
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
