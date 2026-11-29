import { env } from "@/lib/data/env";

export const siteConfig = {
  name: "Simona Scavo",
  title: "Simona Scavo — Fotografa",
  description:
    "Portfolio fotografico di Simona Scavo, fotografa a Carini (PA). Specializzata in maternity, newborn e smash cake; anche famiglia, eventi, still life e visual branding.",
  tagline: "Maternity · Newborn · Smash Cake · Famiglia · Eventi",
  specialty: "maternity, newborn e smash cake",
  locale: "it_IT",
  email: "s.scavo00@gmail.com",
  phone: {
    display: "+39 328 180 6797",
    tel: "+393281806797",
  },
  address: {
    display: "Via Cavour 7, Carini (PA)",
    mapsUrl:
      "https://www.google.com/maps/place/Simona+Scavo+Fotografia/@38.1470786,13.1839453,17z",
  },
  /** Titolare del trattamento (Privacy Policy) — modifica questi campi se necessario */
  dataController: {
    firstName: "Simona",
    lastName: "Scavo",
    email: "s.scavo00@gmail.com",
  },
  social: {
    instagram: "https://www.instagram.com/simona_scavo_fotografia_",
    instagramMaternity: "https://www.instagram.com/simona.scavo.fotografia",
    facebook: "https://www.facebook.com/simona.scavo.376",
    whatsapp: "https://wa.me/393281806797",
  },
  instagramCategories: {
    general: {
      ariaLabel: "Instagram — Portrait & Events",
      lines: ["Portrait &", "Events"],
    },
    maternity: {
      ariaLabel: "Instagram — Newborn & Family",
      lines: ["Newborn &", "Family"],
    },
  },
  keywords: [
    "fotografa",
    "fotografa Carini",
    "fotografa Palermo",
    "portfolio fotografico",
    "fotografia",
    "fotografia maternity",
    "fotografia newborn",
    "smash cake",
    "fotografia gravidanza",
    "fotografia neonati",
    "fotografia famiglia",
    "fotografia eventi",
    "still life",
    "visual branding",
    "Simona Scavo",
    "Carini",
    "Palermo",
    "Sicilia",
  ],
  knowsAbout: [
    "Fotografia maternity",
    "Fotografia newborn",
    "Smash cake",
    "Fotografia di famiglia",
    "Fotografia eventi",
    "Still life",
    "Visual branding",
  ],
  url: env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://simonascavo.com",
} as const;
