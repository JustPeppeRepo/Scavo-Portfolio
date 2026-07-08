import { ContactHero } from "@/components/hero";
import { ContactSection } from "@/components/contact-section";
import { Footer } from "@/components/footer";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Contatti",
  description:
    "Contatta Simona Scavo per collaborazioni in fotografia moda, ritratti ed editoriale.",
  path: "/contact",
});

export const revalidate = 60;

export default function ContactPage() {
  return (
    <main id="main-content">
      <ContactHero />
      <ContactSection />
      <Footer />
    </main>
  );
}
