/**
 * Contatti `/contatti`
 *
 * Componenti: ContactHero (SiteNav), ContactSection (ContactForm, social, mappa), Footer
 * Actions: submitContactForm (Zod, honeypot, rate limit)
 * Hook (client in form/section): useActionState, useState, useEffect
 * SEO: createPageMetadata, revalidate 60s
 */
import { ContactHero } from "@/components/home/hero";
import { ContactSection } from "@/components/contact/contact-section";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";

export const metadata = createPageMetadata({
  title: "Contatti",
  description: `Contatta Simona Scavo per servizi fotografici a Carini (PA): specializzata in ${siteConfig.specialty}, famiglia, eventi e altro.`,
  path: "/contatti",
});

export const revalidate = 60;

export default function ContattiPage() {
  return (
    <main id="main-content">
      <ContactHero />
      <ContactSection />
      <Footer />
    </main>
  );
}
