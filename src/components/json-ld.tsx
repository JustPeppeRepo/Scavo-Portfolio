import Script from "next/script";
import { siteConfig } from "@/lib/site";

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    jobTitle: "Fotografa",
    description: siteConfig.description,
    knowsAbout: ["Fotografia di moda", "Ritratti", "Fotografia editoriale"],
  };

  return (
    <Script
      id="json-ld-person"
      type="application/ld+json"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
