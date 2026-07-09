import { ServiziHero } from "@/components/hero";
import { ServicesList } from "@/components/services-list";
import { Footer } from "@/components/footer";
import { getServiceCategories } from "@/lib/categories";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Servizi",
  description:
    "Servizi fotografici di Simona Scavo: moda, ritratti ed editoriale. Scopri ogni categoria e il relativo portfolio.",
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
