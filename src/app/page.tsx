import { getCategoryGroups } from "@/lib/photos";
import { HomeHero } from "@/components/hero";
import { AboutSection } from "@/components/about-section";
import { CategoryShowcase } from "@/components/category-showcase";
import { Footer } from "@/components/footer";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  description:
    "Portfolio fotografico di Simona Scavo: moda, ritratti ed editoriale tra Milano e Catania.",
});

export const revalidate = 60;

export default async function Home() {
  const groups = await getCategoryGroups();

  return (
    <main id="main-content">
      <HomeHero />
      <AboutSection />
      <CategoryShowcase groups={groups} />
      <Footer />
    </main>
  );
}
