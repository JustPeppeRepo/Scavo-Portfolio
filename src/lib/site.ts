import { env } from "@/lib/env";

export const siteConfig = {
  name: "Simona Scavo",
  title: "Simona Scavo — Fotografa",
  description:
    "Portfolio fotografico di Simona Scavo: moda, ritratti ed editoriale tra Milano e Catania.",
  locale: "it_IT",
  email: "hello@simonascavo.com",
  social: {
    instagram: "https://www.instagram.com/simonascavo/",
    facebook: "https://www.facebook.com/simonascavo",
    whatsapp: "https://wa.me/393331234567",
  },
  keywords: [
    "fotografa",
    "portfolio fotografico",
    "fotografia moda",
    "ritratti",
    "editoriale",
    "Simona Scavo",
    "Milano",
    "Catania",
  ],
  url: env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://simonascavo.com",
} as const;
