/**
 * Homepage `/`
 *
 * Componenti: ImgHero, AboutSection, CategoryShowcase, GoogleReviews, Footer
 * Data: getCategoriesWithPhotos, getCachedGoogleReviews (Suspense)
 * SEO: createPageMetadata (root defaults), revalidate 300s
 * Layout root: SiteNav (via hero), JsonLd, WhatsAppFloat
 */
import { Suspense } from "react";
import { getCategoriesWithPhotos } from "@/lib/data/categories";
import { getCachedGoogleReviews } from "@/lib/data/google-reviews";
import { ImgHero } from "@/components/layout/hero";
import { AboutSection } from "@/components/home/about-section";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { GoogleReviews } from "@/components/home/google-reviews";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import heroImage from "../../public/images/hero-image2.jpg";

export const metadata = createPageMetadata({});

export const revalidate = 300;

async function HomeReviews() {
  const reviews = await getCachedGoogleReviews();
  return <GoogleReviews data={reviews} />;
}

export default async function Home() {
  const items = await getCategoriesWithPhotos();

  return (
    <main id="main-content">
      <ImgHero img={heroImage}/>
      <AboutSection />
      <CategoryShowcase
        items={items}
        reviewsSlot={
          <Suspense fallback={null}>
            <HomeReviews />
          </Suspense>
        }
      />
      <Footer />
    </main>
  );
}
