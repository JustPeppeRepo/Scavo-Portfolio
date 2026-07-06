import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL mancante nel file .env");

const prisma = new PrismaClient({
  adapter: new PrismaPg(new Pool({ connectionString: url })),
});

const unsplash = (id: string, w: number, q: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const photo = (unsplashId: string, categoria: string) => ({
  foto_web: unsplash(unsplashId, 900, 60),
  foto_hd: unsplash(unsplashId, 2400, 90),
  categoria,
});

const photos = [
  photo("photo-1529626455594-4ff0802cfb7e", "Ritratti"),
  photo("photo-1509631179647-0177331693ae", "Moda"),
  photo("photo-1524504388940-b1c1722653e1", "Moda"),
  photo("photo-1494790108377-be9c29b29330", "Ritratti"),
  photo("photo-1469334031218-e382a71b716b", "Moda"),
  photo("photo-1506794778202-cad84cf45f1d", "Ritratti"),
  photo("photo-1441984904996-e0b6ba687e04", "Editoriale"),
  photo("photo-1487222477894-8943e31ef7b2", "Editoriale"),
  photo("photo-1534528741775-53994a69daeb", "Ritratti"),
  photo("photo-1485968579580-b6d095142e6e", "Moda"),
  photo("photo-1496440737103-cd596325d314", "Editoriale"),
  photo("photo-1517841905240-472988babdf9", "Ritratti"),
];

await prisma.portfolioPhoto.createMany({ data: photos });
console.log(`Seed completato: ${photos.length} foto inserite.`);
await prisma.$disconnect();
