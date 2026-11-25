import type { Metadata } from "next";
import { canonicalUrl, isIndexablePage } from "@/lib/seo-policy";

const socialImage = {
  url: "/visuals/estimating-desk.webp",
  width: 1536,
  height: 1024,
  alt: "Construction plans, measuring tools, and estimating documents on a worktable",
};

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  index = true,
}: PageMetadataOptions): Metadata {
  const fullTitle = `${title} | US Estimating`;
  const canonical = canonicalUrl(path);
  // An explicit opt-out remains authoritative; metadata cannot publish a staged route.
  const indexable = index && isIndexablePage(path);
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical },
    robots: indexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true, googleBot: { index: false, follow: true } },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      type: "website",
      siteName: "US Estimating",
      locale: "en_US",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [socialImage.url],
    },
  };
}

