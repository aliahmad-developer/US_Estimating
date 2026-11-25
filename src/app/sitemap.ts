import type { MetadataRoute } from "next";
import { generateStaticParams as generateTradeParams } from "./trades/[slug]/page";
import {
  canonicalUrl,
  isIndexablePage,
  PUBLISHED_STATIC_PATHS,
} from "@/lib/seo-policy";

/**
 * Only published, canonical URLs belong in the sitemap.
 * Trade-detail URLs come from the same route params used by the mounted pages;
 * no separate/hand-maintained trade slug array is introduced.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tradeParams = await generateTradeParams();
  const tradePaths = tradeParams
    .map(({ slug }) => `/trades/${slug}`)
    .filter(isIndexablePage);

  const paths = [...new Set<string>([...PUBLISHED_STATIC_PATHS, ...tradePaths])];

  return paths.map((path) => ({
    url: canonicalUrl(path),
    // Do not invent lastModified timestamps. Add only from real content revisions.
  }));
}
