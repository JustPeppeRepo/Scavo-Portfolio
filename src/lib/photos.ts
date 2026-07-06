import { prisma } from "@/lib/prisma";
import type { Photo } from "@/lib/types";

// Foto di esempio (Unsplash) usate finché il database non è popolato:
// foto_web = versione leggera per la griglia, foto_hd = alta risoluzione
// caricata solo all'apertura della lightbox.
const unsplash = (id: string, w: number, q: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

const demo = (id: number, unsplashId: string, categoria: string): Photo => ({
  id,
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

export type CategoryGroup = {
  categoria: string;
  photos: Photo[];
};

export function groupPhotosByCategory(photos: Photo[]): CategoryGroup[] {
  const map = new Map<string, Photo[]>();

  for (const photo of photos) {
    const list = map.get(photo.categoria) ?? [];
    list.push(photo);
    map.set(photo.categoria, list);
  }

  return [...map.entries()].map(([categoria, groupPhotos]) => ({
    categoria,
    photos: groupPhotos,
  }));
}

export async function getPhotos(): Promise<Photo[]> {
  if (!prisma) return FALLBACK_PHOTOS;

  try {
    const photos = await prisma.portfolioPhoto.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, foto_web: true, foto_hd: true, categoria: true },
    });
    return photos.length > 0 ? photos : FALLBACK_PHOTOS;
  } catch {
    // DB non raggiungibile: la home resta comunque visitabile
    return FALLBACK_PHOTOS;
  }
}

export async function getCategoryGroups(): Promise<CategoryGroup[]> {
  const photos = await getPhotos();
  return groupPhotosByCategory(photos);
}
