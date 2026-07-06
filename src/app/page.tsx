import { getCategoryGroups } from "@/lib/photos";
import { HomeHero } from "@/components/hero";
import { AboutSection } from "@/components/about-section";
import { CategoryShowcase } from "@/components/category-showcase";
import { Footer } from "@/components/footer";

export const revalidate = 60;

export default async function Home() {
  const groups = await getCategoryGroups();

  return (
    <main>
      <HomeHero />
      <AboutSection />
      <CategoryShowcase groups={groups} />
      <Footer />
    </main>
  );
}
