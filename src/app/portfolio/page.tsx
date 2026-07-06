import { getPhotos } from "@/lib/photos";
import { PortfolioHero } from "@/components/hero";
import { Gallery } from "@/components/gallery";
import { Footer } from "@/components/footer";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Portfolio",
  description:
    "Galleria fotografica di Simona Scavo: moda, ritratti ed editoriale.",
  path: "/portfolio",
});

export const revalidate = 60;

type PortfolioPageProps = {
  searchParams: Promise<{ categoria?: string }>;
};

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const { categoria } = await searchParams;
  const photos = await getPhotos();

  const initialFilter =
    categoria && photos.some((p) => p.categoria === categoria) ? categoria : null;

  return (
    <main>
      <PortfolioHero />
      <Gallery photos={photos} initialFilter={initialFilter} />
      <Footer />
    </main>
  );
}
