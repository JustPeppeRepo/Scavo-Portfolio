import sharp from "sharp";

const WEB_MAX_SIDE = 1400;
const WEB_QUALITY = 80;
const HD_MAX_SIDE = 4000;
const HD_QUALITY = 90;

export type ProcessedVariants = {
  web: Buffer;
  hd: Buffer;
  webContentType: "image/webp";
  hdContentType: "image/jpeg";
};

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

/** Genera variante web e HD con una sola decodifica sorgente. */
export async function processPhotoVariants(
  input: Buffer
): Promise<ProcessedVariants> {
  const base = sharp(input).rotate();

  const [web, hd] = await Promise.all([
    base
      .clone()
      .resize(WEB_MAX_SIDE, WEB_MAX_SIDE, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: WEB_QUALITY })
      .toBuffer(),
    base
      .clone()
      .resize(HD_MAX_SIDE, HD_MAX_SIDE, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: HD_QUALITY, mozjpeg: true })
      .toBuffer(),
  ]);

  return {
    web,
    hd,
    webContentType: "image/webp",
    hdContentType: "image/jpeg",
  };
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
