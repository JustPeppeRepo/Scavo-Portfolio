import { env } from "@/lib/env";

export const siteConfig = {
  name: "Simona Scavo",
  title: "Simona Scavo — Fotografa",
  description:
    "Portfolio fotografico di Simona Scavo: specializzata in maternity e newborn photography",
  locale: "it_IT",
  email: "s.scavo00@gmail.com",
  social: {
    instagram: "https://www.instagram.com/simona_scavo_fotografia_/",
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
