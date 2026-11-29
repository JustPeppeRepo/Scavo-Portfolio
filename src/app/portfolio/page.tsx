/**
 * Portfolio `/portfolio` — galleria con filtro opzionale `?categoria=`
 *
 * Componenti: PortfolioHero (SiteNav), Gallery, Footer; Lightbox (dynamic in Gallery)
 * Data: getPhotos, getCategorySlugByName (metadata)
 * SEO: generateMetadata — filtro → noindex + canonical verso `/portfolio/[slug]`
 * Hook (in Gallery, client): useState, useRouter, useCallback, useMemo
 */
import type { Metadata } from "next";
import { getPhotos } from "@/lib/data/photos";
import { getCategorySlugByName } from "@/lib/data/categories";
import { PortfolioHero } from "@/components/home/hero";
import { Gallery } from "@/components/portfolio/gallery";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";

export const revalidate = 60;

type PortfolioPageProps = {
  searchParams: Promise<{ categoria?: string }>;
};

export async function generateMetadata({
  searchParams,
}: PortfolioPageProps): Promise<Metadata> {
  const { categoria } = await searchParams;

  if (categoria) {
    const slug = await getCategorySlugByName(categoria);

    return createPageMetadata({
      title: `Portfolio — ${categoria}`,
      description: `Galleria fotografica ${categoria} di Simona Scavo, fotografa a Carini (PA).`,
      path: `/portfolio?categoria=${encodeURIComponent(categoria)}`,
      canonicalPath: slug ? `/portfolio/${slug}` : "/portfolio",
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: "Portfolio",
    description: `Galleria fotografica di Simona Scavo: specializzata in ${siteConfig.specialty}, con servizi anche per famiglia, eventi, still life e visual branding.`,
    path: "/portfolio",
  });
}

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const { categoria } = await searchParams;
  const photos = await getPhotos();

  const initialFilter =
    categoria && photos.some((p) => p.categoria === categoria) ? categoria : null;

  return (
    <main id="main-content">
      <PortfolioHero />
      <Gallery photos={photos} initialFilter={initialFilter} />
      <Footer />
    </main>
  );
}
