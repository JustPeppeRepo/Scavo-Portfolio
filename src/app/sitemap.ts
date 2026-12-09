import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/data/site";
import { prisma } from "@/lib/storage/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let categories: { slug: string; updatedAt: Date }[] = [];
  let lastPhotoUpdate: Date | undefined;

  if (prisma) {
    const [categoryRows, latestPhoto] = await Promise.all([
      prisma.portfolioCategory.findMany({
        where: { photos: { some: {} } },
        select: { slug: true, updatedAt: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.portfolioPhoto.findFirst({
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
    ]);
    categories = categoryRows;
    lastPhotoUpdate = latestPhoto?.createdAt;
  }

  const lastModified = lastPhotoUpdate ?? new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/portfolio`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/servizi`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${siteConfig.url}/sala`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.84,
    },
    ...categories.map((category) => ({
      url: `${siteConfig.url}/portfolio/${category.slug}`,
      lastModified: category.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteConfig.url}/contatti`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  return entries;
}
