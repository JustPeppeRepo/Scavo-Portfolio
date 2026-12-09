/**
 * Servizi `/servizi`
 *
 * Componenti: ServiziHero (SiteNav), ServicesList, Footer
 * Data: getServiceCategories
 * SEO: createPageMetadata, revalidate 60s
 */

import {ImgHero} from "@/components/layout/hero";
import { ServiziHero } from "@/components/layout/hero";
import { ServicesList } from "@/components/home/services-list";
import { Footer } from "@/components/layout/footer";
import { getServiceCategories } from "@/lib/data/categories";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";

import serviziImg from "../../../public/sala/quadri.jpg";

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
      <ImgHero img={serviziImg}/>
      <ServiziHero/>
      <ServicesList items={items} />
      <Footer />
    </main>
  );
}
