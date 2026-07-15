import { siteConfig } from "@/lib/site";

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    image: `${siteConfig.url}/opengraph-image`,
    jobTitle: "Fotografa",
    description: siteConfig.description,
    sameAs: Object.values(siteConfig.social).filter((url) =>
      url.startsWith("http"),
    ),
    knowsAbout: ["Fotografia di moda", "Ritratti", "Fotografia editoriale"],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
