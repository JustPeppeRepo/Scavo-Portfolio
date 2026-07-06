import { getPhotos } from "@/lib/photos";

// ISR: le modifiche fatte da Forest Admin compaiono entro 60s senza redeploy
export const revalidate = 60;
import { Hero } from "@/components/hero";
import { Gallery } from "@/components/gallery";
import { Footer } from "@/components/footer";

export default async function Home() {
  const photos = await getPhotos();

  return (
    <main>
      <Hero />
      <Gallery photos={photos} />
      <Footer />
    </main>
  );
}
