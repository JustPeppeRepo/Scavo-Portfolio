/**
 * Servizi `/servizi`
 *
 * Componenti: ServiziHero (SiteNav), ServicesList, Footer
 * Data: getServiceCategories
 * SEO: createPageMetadata, revalidate 60s
 */
import { ServiziHero } from "@/components/home/hero";
import { ServicesList } from "@/components/home/services-list";
import { Footer } from "@/components/layout/footer";
import { getServiceCategories } from "@/lib/data/categories";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";

export const metadata = createPageMetadata({
  title: "Servizi",
  description: `Servizi fotografici di Simona Scavo a Carini (PA): specializzata in ${siteConfig.specialty}. Scopri ogni categoria e il relativo portfolio.`,
  path: "/servizi",
});

export const revalidate = 60;

export default async function ServiziPage() {
  const items = await getServiceCategories();

  return (
    <main id="main-content">
      <ServiziHero />
      <ServicesList items={items} />
      <Footer />
    </main>
  );
}
