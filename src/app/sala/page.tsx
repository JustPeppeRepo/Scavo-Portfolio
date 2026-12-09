import { ImgHero } from "@/components/layout/hero";
import { HeroTitle } from "@/components/layout/hero";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";
import salaImage from "../../../public/sala/sala2.jpg";
import SalaComponent from "@/components/sala/sala";

export const metadata = createPageMetadata({
  title: "Sala",
  description: `Contatta Simona Scavo per servizi fotografici a Carini (PA): specializzata in ${siteConfig.specialty}, famiglia, eventi e altro.`,
  path: "/sala",
});

export const revalidate = 60;


export default function SalaPage() {
  return (
    <main id="main-content">
      <ImgHero img={salaImage}/>
      <HeroTitle title="Sala" />
      <SalaComponent/>
      <Footer />
    </main>
  );
}
