import fs from "node:fs";
import sharp from "sharp";

const source = "scripts/logo-source.png";
const logoOut = "public/logo.svg";
const faviconLightOut = "public/favicon-light.svg";
const faviconDarkOut = "public/favicon-dark.svg";
const appIconOut = "src/app/icon.png";
const ogMarkOut = "public/og-mark.png";

const FAVICON_SIZE = 64;
const LOGO_MAX = 56;
const INK_THRESHOLD = 90;
const OG_MARK_SIZE = 320;

async function toTransparentPng(input) {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (r > 240 && g > 240 && b > 240) {
      data[i + 3] = 0;
    }
  }

  return sharp(Buffer.from(data), {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();
}

async function toThinSilhouette(transparentPng, color) {
  const trimmed = await sharp(transparentPng).trim().toBuffer();
  const { data, info } = await sharp(trimmed)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const [tr, tg, tb] = color === "white" ? [255, 255, 255] : [0, 0, 0];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    const isInk =
      a > 20 && r < INK_THRESHOLD && g < INK_THRESHOLD && b < INK_THRESHOLD;

    if (isInk) {
      data[i] = tr;
      data[i + 1] = tg;
      data[i + 2] = tb;
      data[i + 3] = 255;
    } else {
      data[i + 3] = 0;
    }
  }

  return {
    png: await sharp(Buffer.from(data), {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png()
      .toBuffer(),
    width: info.width,
    height: info.height,
  };
}

async function recolorInkToWhite(transparentPng) {
  const { data, info } = await sharp(transparentPng)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 0) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
  }

  return sharp(Buffer.from(data), {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();
}

async function buildFaviconPng(transparentPng, variant) {
  const trimmed = await sharp(transparentPng).trim().toBuffer();
  const artwork =
    variant === "white" ? await recolorInkToWhite(trimmed) : trimmed;
  const meta = await sharp(artwork).metadata();
  const scale = LOGO_MAX / Math.max(meta.width ?? 1, meta.height ?? 1);
  const width = Math.max(1, Math.round((meta.width ?? 1) * scale));
  const height = Math.max(1, Math.round((meta.height ?? 1) * scale));

  const resized = await sharp(artwork)
    .resize(width, height, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: FAVICON_SIZE,
      height: FAVICON_SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, gravity: "center" }])
    .png()
    .toBuffer();
}

function faviconSvg(pngBuffer) {
  const base64 = pngBuffer.toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FAVICON_SIZE}" height="${FAVICON_SIZE}" viewBox="0 0 ${FAVICON_SIZE} ${FAVICON_SIZE}" role="img" aria-label="Simona Scavo">
  <image href="data:image/png;base64,${base64}" width="${FAVICON_SIZE}" height="${FAVICON_SIZE}" />
</svg>
`;
}

function headerLogoSvg({ width, height, lightBase64, darkBase64 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Simona Scavo">
  <style>
    .logo-light { display: block; }
    .logo-dark { display: none; }
    @media (prefers-color-scheme: dark) {
      .logo-light { display: none; }
      .logo-dark { display: block; }
    }
  </style>
  <image class="logo-light" href="data:image/png;base64,${lightBase64}" width="${width}" height="${height}" />
  <image class="logo-dark" href="data:image/png;base64,${darkBase64}" width="${width}" height="${height}" />
</svg>
`;
}

const sourceBuffer = fs.readFileSync(source);
const transparentPng = await toTransparentPng(sourceBuffer);

const lightSilhouette = await toThinSilhouette(transparentPng, "black");
const darkSilhouette = await toThinSilhouette(transparentPng, "white");

fs.writeFileSync(
  logoOut,
  headerLogoSvg({
    width: lightSilhouette.width,
    height: lightSilhouette.height,
    lightBase64: lightSilhouette.png.toString("base64"),
    darkBase64: darkSilhouette.png.toString("base64"),
  }),
);

const faviconLightPng = await buildFaviconPng(transparentPng, "black");
const faviconDarkPng = await buildFaviconPng(transparentPng, "white");

fs.writeFileSync(faviconLightOut, faviconSvg(faviconLightPng));
fs.writeFileSync(faviconDarkOut, faviconSvg(faviconDarkPng));
fs.writeFileSync(appIconOut, faviconLightPng);

{
  const white = await recolorInkToWhite(transparentPng);
  const trimmed = await sharp(white).trim().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const scale =
    (OG_MARK_SIZE - 16) / Math.max(meta.width ?? 1, meta.height ?? 1);
  const width = Math.max(1, Math.round((meta.width ?? 1) * scale));
  const height = Math.max(1, Math.round((meta.height ?? 1) * scale));
  const resized = await sharp(trimmed)
    .resize(width, height, { fit: "inside", kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();
  const ogPng = await sharp({
    create: {
      width: OG_MARK_SIZE,
      height: OG_MARK_SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, gravity: "center" }])
    .png()
    .toBuffer();
  fs.writeFileSync(ogMarkOut, ogPng);
}

console.log(
  `Wrote ${logoOut}, ${faviconLightOut}, ${faviconDarkOut}, ${appIconOut}, ${ogMarkOut}`,
);
