import fs from "node:fs";
import sharp from "sharp";

const source = "scripts/logo-source.png";
const logoOut = "public/logo.svg";
const iconOut = "src/app/icon.svg";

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

const sourceBuffer = fs.readFileSync(source);
const transparentPng = await toTransparentPng(sourceBuffer);
const meta = await sharp(transparentPng).metadata();
const width = meta.width ?? 1024;
const height = meta.height ?? 682;
const logoBase64 = transparentPng.toString("base64");

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Simona Scavo">
  <image href="data:image/png;base64,${logoBase64}" width="${width}" height="${height}" />
</svg>
`;

fs.writeFileSync(logoOut, logoSvg);

const iconSize = 32;
const iconPng = await sharp(transparentPng)
  .trim()
  .resize(iconSize, iconSize, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

const iconBase64 = iconPng.toString("base64");
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${iconSize}" height="${iconSize}" viewBox="0 0 ${iconSize} ${iconSize}" role="img" aria-label="Simona Scavo">
  <image href="data:image/png;base64,${iconBase64}" width="${iconSize}" height="${iconSize}" />
</svg>
`;

fs.writeFileSync(iconOut, iconSvg);
console.log(`Wrote ${logoOut} and ${iconOut}`);
