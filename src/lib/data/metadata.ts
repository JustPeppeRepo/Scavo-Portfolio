import type { Metadata } from "next";
import { siteConfig } from "@/lib/data/site";

const defaultOgImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} — Portfolio fotografico`,
};

export function createPageMetadata({
  title,
  description,
  path = "",
  canonicalPath,
  noIndex = false,
  ogImageUrl,
  ogImageAlt,
}: {
  title?: string;
  description?: string;
  path?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  ogImageUrl?: string;
  ogImageAlt?: string;
}): Metadata {
  const documentTitle = title
    ? title
    : { absolute: siteConfig.title };
  const socialTitle = title
    ? `${title} | ${siteConfig.name}`
    : siteConfig.title;
  const pageDescription = description ?? siteConfig.description;
  const canonicalUrl = `${siteConfig.url}${canonicalPath ?? path}`;
  const ogImage = ogImageUrl
    ? {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: ogImageAlt ?? socialTitle,
      }
    : defaultOgImage;

  return {
    title: documentTitle,
    description: pageDescription,
    keywords: [...siteConfig.keywords],
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: canonicalUrl,
      siteName: siteConfig.name,
      title: socialTitle,
      description: pageDescription,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: pageDescription,
      images: [ogImage.url],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  ...createPageMetadata({}),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  icons: {
    icon: [
      {
        url: "/favicon-light.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};
