import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let categories: { name: string; updatedAt: Date }[] = [];
  let lastPhotoUpdate: Date | undefined;

  if (prisma) {
    const [categoryRows, latestPhoto] = await Promise.all([
      prisma.portfolioCategory.findMany({
        where: { photos: { some: {} } },
        select: { name: true, updatedAt: true },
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
    ...categories.map((category) => ({
      url: `${siteConfig.url}/portfolio?categoria=${encodeURIComponent(category.name)}`,
      lastModified: category.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteConfig.url}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  return entries;
}
