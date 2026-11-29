import { siteConfig } from "@/lib/data/site";

export function JsonLd() {
  const sameAs = Object.values(siteConfig.social).filter((url) =>
    url.startsWith("http"),
  );

  const personId = `${siteConfig.url}/#person`;
  const businessId = `${siteConfig.url}/#business`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: siteConfig.name,
        url: siteConfig.url,
        email: siteConfig.email,
        image: `${siteConfig.url}/opengraph-image`,
        jobTitle: "Fotografa",
        description: siteConfig.description,
        sameAs,
        knowsAbout: [...siteConfig.knowsAbout],
        worksFor: { "@id": businessId },
      },
      {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": businessId,
        name: `${siteConfig.name} — Fotografia`,
        url: siteConfig.url,
        image: `${siteConfig.url}/opengraph-image`,
        telephone: siteConfig.phone.tel,
        email: siteConfig.email,
        description: siteConfig.description,
        founder: { "@id": personId },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Via Cavour 7",
          addressLocality: "Carini",
          addressRegion: "PA",
          postalCode: "90044",
          addressCountry: "IT",
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Provincia di Palermo",
        },
        sameAs,
        knowsAbout: [...siteConfig.knowsAbout],
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.title,
        description: siteConfig.description,
        inLanguage: "it-IT",
        publisher: { "@id": personId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
