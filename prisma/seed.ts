import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import { slugifyCategoryName } from "../src/lib/data/slug.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL mancante nel file .env");

const prisma = new PrismaClient({
  adapter: new PrismaPg(new Pool({ connectionString: url })),
});

const unsplash = (id: string, w: number, q: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const CATEGORY_SEED = [
  {
    name: "Ritratti",
    description:
      "Volti e identità catturati con luce naturale e intensità narrativa.",
    coverUrl: unsplash("photo-1529626455594-4ff0802cfb7e", 900, 60),
  },
  {
    name: "Moda",
    description:
      "Campagne, lookbook e editoriale moda tra estetica e movimento.",
    coverUrl: unsplash("photo-1509631179647-0177331693ae", 900, 60),
  },
  {
    name: "Editoriale",
    description:
      "Storie visive e narrazioni per brand e pubblicazioni.",
    coverUrl: unsplash("photo-1441984904996-e0b6ba687e04", 900, 60),
  },
] as const;

const photos = [
  { unsplashId: "photo-1529626455594-4ff0802cfb7e", category: "Ritratti" },
  { unsplashId: "photo-1509631179647-0177331693ae", category: "Moda" },
  { unsplashId: "photo-1524504388940-b1c1722653e1", category: "Moda" },
  { unsplashId: "photo-1494790108377-be9c29b29330", category: "Ritratti" },
  { unsplashId: "photo-1469334031218-e382a71b716b", category: "Moda" },
  { unsplashId: "photo-1506794778202-cad84cf45f1d", category: "Ritratti" },
  { unsplashId: "photo-1441984904996-e0b6ba687e04", category: "Editoriale" },
  { unsplashId: "photo-1487222477894-8943e31ef7b2", category: "Editoriale" },
  { unsplashId: "photo-1534528741775-53994a69daeb", category: "Ritratti" },
  { unsplashId: "photo-1485968579580-b6d095142e6e", category: "Moda" },
  { unsplashId: "photo-1496440737103-cd596325d314", category: "Editoriale" },
  { unsplashId: "photo-1517841905240-472988babdf9", category: "Ritratti" },
];

const categoryMap = new Map<string, number>();

for (const [index, cat] of CATEGORY_SEED.entries()) {
  const row = await prisma.portfolioCategory.create({
    data: {
      name: cat.name,
      slug: slugifyCategoryName(cat.name),
      description: cat.description,
      coverUrl: cat.coverUrl,
      sortOrder: index,
    },
  });
  categoryMap.set(cat.name, row.id);
}

await prisma.portfolioPhoto.createMany({
  data: photos.map((p) => ({
    foto_web: unsplash(p.unsplashId, 900, 60),
    foto_hd: unsplash(p.unsplashId, 2400, 90),
    categoryId: categoryMap.get(p.category)!,
  })),
});

console.log(
  `Seed completato: ${CATEGORY_SEED.length} categorie, ${photos.length} foto.`
);
await prisma.$disconnect();
