import { env } from "@/lib/env";

export const siteConfig = {
  name: "Simona Scavo",
  title: "Simona Scavo — Fotografa",
  description:
    "Portfolio fotografico di Simona Scavo: specializzata in maternity e newborn photography",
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
  social: {
    instagram: "https://www.instagram.com/simona_scavo_fotografia_/",
    instagramMaternity: "#",
    facebook: "https://www.facebook.com/simona.scavo.376",
    whatsapp: "https://wa.me/3281806797",
  },
  keywords: [
    "fotografa",
    "portfolio fotografico",
    "fotografia",
    "newborn photography",
    "maternity photography",
    "eventi",
    "Simona Scavo",
    "Palermo",
    "Carini",
  ],
  url: env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://simonascavo.com",
} as const;
