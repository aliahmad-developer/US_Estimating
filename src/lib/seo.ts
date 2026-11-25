import type { Metadata } from "next";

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
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    robots: index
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
      : { index: false, follow: false, noarchive: true },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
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

