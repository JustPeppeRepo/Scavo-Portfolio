import fs from "node:fs";
import sharp from "sharp";

const width = 1200;
const height = 630;

const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#0d0d0d"/>
  <text x="80" y="220" fill="rgba(244,241,236,0.7)" font-family="Georgia, serif" font-size="28" letter-spacing="8">PORTFOLIO FOTOGRAFICO</text>
  <text x="80" y="340" fill="#f4f1ec" font-family="Georgia, serif" font-size="84" font-style="italic">Simona Scavo</text>
  <text x="80" y="420" fill="rgba(244,241,236,0.8)" font-family="Arial, sans-serif" font-size="26">Maternity · Newborn · Smash Cake · Famiglia · Eventi</text>
</svg>`;

const buf = await sharp(Buffer.from(svg)).png().toBuffer();
fs.writeFileSync("src/app/opengraph-image.png", buf);
console.log(`Wrote src/app/opengraph-image.png (${buf.length} bytes)`);
