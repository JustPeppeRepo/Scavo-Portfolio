/**
 * Contatti `/contatti`
 *
 * Componenti: ContactHero (SiteNav), ContactSection (ContactForm, social, mappa), Footer
 * Actions: submitContactForm (Zod, honeypot, rate limit)
 * Hook (client in form/section): useActionState, useState, useEffect
 * SEO: createPageMetadata, revalidate 60s
 */
import { HeroTitle } from "@/components/layout/hero";
import { ContactSection } from "@/components/contact/contact-section";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";
import { ImgHero } from "@/components/layout/hero";
import salaImageExternal from "../../../public/sala/esterno.jpg";

export const metadata = createPageMetadata({
  title: "Contatti",
  description: `Contatta Simona Scavo per servizi fotografici a Carini (PA): specializzata in ${siteConfig.specialty}, famiglia, eventi e altro.`,
  path: "/contatti",
});

export const revalidate = 60;

export default function ContattiPage() {
  return (
    <main id="main-content">
      <ImgHero img={salaImageExternal}/>
      <HeroTitle title="Contatti" />
      <ContactSection />
      <Footer />
    </main>
  );
}
