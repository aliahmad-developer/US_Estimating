import type { Metadata } from "next";
import { canonicalUrl, isIndexablePage, SITE_URL } from "@/lib/seo-policy";

// The currently approved deployment is staging. Keep social sharing on that
// host by default until the new website is deployed on the canonical domain.
// The optional build-time override allows the production build to switch both
// social URLs without changing search canonicals or reading request headers.
const DEFAULT_SOCIAL_ORIGIN = "https://dev.usestimating.com";

function getSocialOrigin(): string {
  const configured = process.env.SITE_SOCIAL_IMAGE_ORIGIN?.trim() || DEFAULT_SOCIAL_ORIGIN;
  const errorMessage = "SITE_SOCIAL_IMAGE_ORIGIN must be an HTTPS origin without credentials, path, query or fragment.";
  let origin: URL;
  try {
    origin = new URL(configured);
  } catch {
    throw new Error(errorMessage);
  }
  if (origin.protocol !== "https:" || origin.href !== `${origin.origin}/`) {
    throw new Error(errorMessage);
  }
  return origin.origin;
}

const socialOrigin = getSocialOrigin();
const socialImageUrl = `${socialOrigin}/brand/open-graph.png`;

/** Social object URL for this build, independent of the search canonical. */
export function socialPageUrl(path: string): string {
  return `${socialOrigin}${canonicalUrl(path).slice(SITE_URL.length)}`;
}

export const socialImage = {
  url: socialImageUrl,
  secureUrl: socialImageUrl,
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "US Estimating — construction estimating and quantity takeoffs",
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
      url: socialPageUrl(path),
      type: "website",
      siteName: "US Estimating",
      locale: "en_US",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: socialImage.url, alt: socialImage.alt }],
    },
  };
}

