import type { Metadata } from "next";
import { getPhotos } from "@/lib/photos";
import { PortfolioHero } from "@/components/hero";
import { Gallery } from "@/components/gallery";
import { Footer } from "@/components/footer";
import { createPageMetadata } from "@/lib/metadata";

export const revalidate = 60;

type PortfolioPageProps = {
  searchParams: Promise<{ categoria?: string }>;
};

export async function generateMetadata({
  searchParams,
}: PortfolioPageProps): Promise<Metadata> {
  const { categoria } = await searchParams;

  if (categoria) {
    return createPageMetadata({
      title: `Portfolio — ${categoria}`,
      description: `Galleria fotografica di Simona Scavo: categoria ${categoria}.`,
      path: `/portfolio?categoria=${encodeURIComponent(categoria)}`,
    });
  }

  return createPageMetadata({
    title: "Portfolio",
    description:
      "Galleria fotografica di Simona Scavo: moda, ritratti ed editoriale.",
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
