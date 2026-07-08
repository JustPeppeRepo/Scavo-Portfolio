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

/** Genera variante web ottimizzata e normalizza l'HD da un buffer sorgente. */
export async function processPhotoVariants(
  input: Buffer
): Promise<ProcessedVariants> {
  const web = await sharp(input)
    .rotate()
    .resize(WEB_MAX_SIDE, WEB_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: WEB_QUALITY })
    .toBuffer();

  const hd = await sharp(input)
    .rotate()
    .resize(HD_MAX_SIDE, HD_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: HD_QUALITY, mozjpeg: true })
    .toBuffer();

  return {
    web,
    hd,
    webContentType: "image/webp",
    hdContentType: "image/jpeg",
  };
}
