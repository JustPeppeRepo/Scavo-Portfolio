import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { slugifyCategoryName } from "@/lib/slug";
import { isProduction } from "@/lib/env";
import { withTimeout } from "@/lib/with-timeout";

export const CATEGORIES_CACHE_TAG = "categories";
const CATEGORIES_CACHE_SECONDS = 300;

const DEV_DB_TIMEOUT_MS = 5_000;

export type CategoryRecord = {
  id: number;
  name: string;
  slug: string;
  description: string;
  pageDescription: string;
  coverUrl: string | null;
  sortOrder: number;
  photoCount: number;
};

export type CategoryShowcaseItem = {
  name: string;
  slug: string;
  description: string;
  coverUrl: string;
  href: string;
  galleryHref: string;
};

export type CategoryServiceItem = CategoryShowcaseItem & {
  pageExcerpt: string;
};

export type CategoryDetailRecord = CategoryRecord & {
  photos: { id: number; foto_web: string; foto_hd: string }[];
};

const FALLBACK_DESCRIPTIONS: Record<string, string> = {
  Ritratti:
    "Volti e identità catturati con luce naturale e intensità narrativa.",
  Moda: "Campagne, lookbook e editoriale moda tra estetica e movimento.",
  Editoriale: "Storie visive e narrazioni per brand e pubblicazioni.",
};

const FALLBACK_COVERS: Record<string, string> = {
  Ritratti:
    "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=900&q=60",
  Moda: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=60",
  Editoriale:
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=60",
};

function mapCategory(row: {
  id: number;
  name: string;
  slug: string;
  description: string;
  pageDescription: string;
  coverUrl: string | null;
  sortOrder: number;
  _count: { photos: number };
}): CategoryRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    pageDescription: row.pageDescription,
    coverUrl: row.coverUrl,
    sortOrder: row.sortOrder,
    photoCount: row._count.photos,
  };
}

async function fetchAllCategoriesFromDb(): Promise<CategoryRecord[]> {
  if (!prisma) return getFallbackCategories();

  try {
    const query = prisma.portfolioCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { photos: true } } },
    });
    const rows = isProduction
      ? await query
      : await withTimeout(query, DEV_DB_TIMEOUT_MS);

    if (rows === "timeout") return getFallbackCategories();
    return rows.map(mapCategory);
  } catch {
    return getFallbackCategories();
  }
}

export async function getAllCategories(): Promise<CategoryRecord[]> {
  if (!prisma) return getFallbackCategories();

  return unstable_cache(
    fetchAllCategoriesFromDb,
    ["all-categories-v1"],
    { revalidate: CATEGORIES_CACHE_SECONDS, tags: [CATEGORIES_CACHE_TAG] },
  )();
}

export async function getCategoriesWithPhotos(): Promise<CategoryShowcaseItem[]> {
  const categories = await getAllCategories();
  return categories
    .filter((c) => c.photoCount > 0 && c.coverUrl)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      description:
        c.description ||
        `${c.photoCount} ${c.photoCount === 1 ? "fotografia" : "fotografie"} in portfolio.`,
      coverUrl: c.coverUrl!,
      href: `/portfolio/${c.slug}`,
      galleryHref: `/portfolio?categoria=${encodeURIComponent(c.name)}`,
    }));
}

export async function getServiceCategories(): Promise<CategoryServiceItem[]> {
  const categories = await getAllCategories();
  return categories
    .filter((c) => c.photoCount > 0)
    .map((c) => {
      const paragraphs = splitPageDescription(c.pageDescription);
      const pageExcerpt =
        paragraphs[0] ??
        (c.description ||
          `${c.photoCount} ${c.photoCount === 1 ? "fotografia" : "fotografie"} in portfolio.`);

      return {
        name: c.name,
        slug: c.slug,
        description:
          c.description ||
          `${c.photoCount} ${c.photoCount === 1 ? "fotografia" : "fotografie"} in portfolio.`,
        coverUrl: c.coverUrl ?? FALLBACK_COVERS[c.name] ?? "",
        href: `/portfolio/${c.slug}`,
        galleryHref: `/portfolio?categoria=${encodeURIComponent(c.name)}`,
        pageExcerpt,
      };
    })
    .filter((c) => c.coverUrl);
}

export async function getCategorySlugsWithPhotos(): Promise<{ slug: string }[]> {
  if (!prisma) return [];

  try {
    const rows = await prisma.portfolioCategory.findMany({
      where: { photos: { some: {} } },
      select: { slug: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export function splitPageDescription(text: string): string[] {
  if (!text.trim()) return [];
  return text
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function categoryMetaDescription(
  pageDescription: string,
  description: string,
  name: string
): string {
  const source = pageDescription.trim() || description.trim();
  if (source) {
    const normalized = source.replace(/\s+/g, " ").trim();
    return normalized.length > 160
      ? `${normalized.slice(0, 157)}…`
      : normalized;
  }
  return `Portfolio fotografico di Simona Scavo: categoria ${name}.`;
}

export async function getCategoryNamesWithPhotos(): Promise<string[]> {
  const categories = await getAllCategories();
  return categories.filter((c) => c.photoCount > 0).map((c) => c.name);
}

export async function getCategorySlugByName(name: string): Promise<string | null> {
  const categories = await getAllCategories();
  return categories.find((c) => c.name === name)?.slug ?? null;
}

export async function getCategoryBySlug(
  slug: string
): Promise<CategoryDetailRecord | null> {
  if (!prisma) return null;

  try {
    const row = await prisma.portfolioCategory.findUnique({
      where: { slug },
      include: {
        _count: { select: { photos: true } },
        photos: {
          orderBy: { createdAt: "desc" },
          select: { id: true, foto_web: true, foto_hd: true },
        },
      },
    });
    if (!row || row._count.photos === 0) return null;

    return {
      ...mapCategory(row),
      photos: row.photos,
    };
  } catch {
    return null;
  }
}

export async function categoryExists(categoryId: number): Promise<boolean> {
  if (!prisma) return false;
  const count = await prisma.portfolioCategory.count({ where: { id: categoryId } });
  return count > 0;
}

export async function ensureUniqueSlug(baseName: string, excludeId?: number): Promise<string> {
  if (!prisma) return slugifyCategoryName(baseName);

  let slug = slugifyCategoryName(baseName);
  if (!slug) slug = "categoria";

  let candidate = slug;
  let n = 2;
  while (true) {
    const existing = await prisma.portfolioCategory.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${slug}-${n}`;
    n += 1;
  }
}

function getFallbackCategories(): CategoryRecord[] {
  return ["Ritratti", "Moda", "Editoriale"].map((name, index) => ({
    id: index + 1,
    name,
    slug: slugifyCategoryName(name),
    description: FALLBACK_DESCRIPTIONS[name] ?? "",
    pageDescription: "",
    coverUrl: FALLBACK_COVERS[name] ?? null,
    sortOrder: index,
    photoCount: 4,
  }));
}

export function getFallbackShowcaseItems(): CategoryShowcaseItem[] {
  return getFallbackCategories()
    .filter((c) => c.coverUrl)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      description: c.description,
      coverUrl: c.coverUrl!,
      href: `/portfolio/${c.slug}`,
      galleryHref: `/portfolio?categoria=${encodeURIComponent(c.name)}`,
    }));
}
