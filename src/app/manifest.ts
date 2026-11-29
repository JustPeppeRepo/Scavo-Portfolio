import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.title,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    lang: "it",
    background_color: "#e4ddd3",
    theme_color: "#e4ddd3",
    icons: [
      {
        src: "/favicon-light.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon-dark.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
