import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo-policy";

/**
 * Keep staged pages crawlable so Google can read their X-Robots-Tag: noindex.
 * Disallow only API endpoints; never block Next's CSS/JS/image resources.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
