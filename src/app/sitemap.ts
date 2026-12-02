import type { MetadataRoute } from "next";
import {
  canonicalUrl,
  isIndexablePage,
  PUBLISHED_STATIC_PATHS,
  PUBLISHED_TRADE_PATHS,
} from "@/lib/seo-policy";

/**
 * Only published, canonical URLs belong in the sitemap.
 * Trade-detail URLs come from the same registry used by the dynamic route.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...new Set<string>([...PUBLISHED_STATIC_PATHS, ...PUBLISHED_TRADE_PATHS]),
  ].filter(isIndexablePage);

  return paths.map((path) => ({
    url: canonicalUrl(path),
  }));
}
