import sharp from "sharp";

const WEB_MAX_SIDE = 1400;
const WEB_QUALITY = 80;

/** Genera solo la variante web per il portfolio. */
export async function processPhotoWeb(
  input: Buffer
): Promise<{ web: Buffer; contentType: "image/webp" }> {
  const web = await sharp(input)
    .rotate()
    .resize(WEB_MAX_SIDE, WEB_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: WEB_QUALITY })
    .toBuffer();

  return { web, contentType: "image/webp" };
}

const COVER_MAX_SIDE = 1600;
const COVER_QUALITY = 82;

/** Variante web per copertina categoria. */
export async function processCoverWeb(
  input: Buffer
): Promise<{ web: Buffer; contentType: "image/webp" }> {
  const web = await sharp(input)
    .rotate()
    .resize(COVER_MAX_SIDE, COVER_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: COVER_QUALITY })
    .toBuffer();

  return { web, contentType: "image/webp" };
}
