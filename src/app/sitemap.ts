import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let categories: string[] = [];
  let lastPhotoUpdate: Date | undefined;

  if (prisma) {
    const photos = await prisma.portfolioPhoto.findMany({
      select: { categoria: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    categories = [...new Set(photos.map((p) => p.categoria))];
    lastPhotoUpdate = photos[0]?.createdAt;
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
    ...categories.map((categoria) => ({
      url: `${siteConfig.url}/portfolio?categoria=${encodeURIComponent(categoria)}`,
      lastModified,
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
