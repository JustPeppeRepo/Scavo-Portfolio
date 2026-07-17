import { siteConfig } from "@/lib/site";

export function JsonLd() {
  const sameAs = Object.values(siteConfig.social).filter((url) =>
    url.startsWith("http"),
  );

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteConfig.url}/#person`,
        name: siteConfig.name,
        url: siteConfig.url,
        email: siteConfig.email,
        image: `${siteConfig.url}/opengraph-image`,
        jobTitle: "Fotografa",
        description: siteConfig.description,
        sameAs,
        knowsAbout: [...siteConfig.knowsAbout],
      },
      {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": `${siteConfig.url}/#business`,
        name: `${siteConfig.name} — Fotografia`,
        url: siteConfig.url,
        image: `${siteConfig.url}/opengraph-image`,
        telephone: siteConfig.phone.tel,
        email: siteConfig.email,
        description: siteConfig.description,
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
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
