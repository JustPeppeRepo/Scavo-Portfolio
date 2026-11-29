import { prisma } from "@/lib/storage/prisma";
import type { Photo } from "@/lib/data/types";
import { isProduction } from "@/lib/data/env";
import { withTimeout } from "@/lib/data/with-timeout";

const DEV_DB_TIMEOUT_MS = 5_000;

const unsplash = (id: string, w: number, q: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const demo = (id: number, unsplashId: string, categoria: string): Photo => ({
  id,
  categoryId: id,
  foto_web: unsplash(unsplashId, 900, 60),
  foto_hd: unsplash(unsplashId, 2400, 90),
  categoria,
});

const FALLBACK_PHOTOS: Photo[] = [
  demo(1, "photo-1529626455594-4ff0802cfb7e", "Ritratti"),
  demo(2, "photo-1509631179647-0177331693ae", "Moda"),
  demo(3, "photo-1524504388940-b1c1722653e1", "Moda"),
  demo(4, "photo-1494790108377-be9c29b29330", "Ritratti"),
  demo(5, "photo-1469334031218-e382a71b716b", "Moda"),
  demo(6, "photo-1506794778202-cad84cf45f1d", "Ritratti"),
  demo(7, "photo-1441984904996-e0b6ba687e04", "Editoriale"),
  demo(8, "photo-1487222477894-8943e31ef7b2", "Editoriale"),
  demo(9, "photo-1534528741775-53994a69daeb", "Ritratti"),
  demo(10, "photo-1485968579580-b6d095142e6e", "Moda"),
  demo(11, "photo-1496440737103-cd596325d314", "Editoriale"),
  demo(12, "photo-1517841905240-472988babdf9", "Ritratti"),
];

export async function getPhotos(): Promise<Photo[]> {
  if (!prisma) return FALLBACK_PHOTOS;

  try {
    const query = prisma.portfolioPhoto.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        foto_web: true,
        foto_hd: true,
        categoryId: true,
        category: { select: { name: true } },
      },
    });
    const photos = isProduction
      ? await query
      : await withTimeout(query, DEV_DB_TIMEOUT_MS);

    if (photos === "timeout") return FALLBACK_PHOTOS;
    if (photos.length === 0) return FALLBACK_PHOTOS;

    return photos.map((p) => ({
      id: p.id,
      categoryId: p.categoryId,
      foto_web: p.foto_web,
      foto_hd: p.foto_hd,
      categoria: p.category.name,
    }));
  } catch {
    return FALLBACK_PHOTOS;
  }
}
