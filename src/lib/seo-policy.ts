/**
 * Approved US Estimating search-index publication policy.
 *
 * Mounted public routes belong in the index unless explicitly held back.
 * Keep the list in sync with actual src/app routes and published service slugs.
 * Trade slugs are sourced by sitemap.ts from the Trades page's existing
 * generateStaticParams() export; do not duplicate them here.
 */
export const SITE_URL = "https://usestimating.com";

export const PUBLISHED_STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/request-quote",
  "/services",
  "/services/construction-cost-estimating",
  "/services/quantity-takeoff",
  "/services/construction-scheduling",
  "/services/construction-planning",
  "/testimonials",
  "/trades",
] as const;

/** Projects is mounted but unpublished; Work Samples remains staged. */
export const UNPUBLISHED_PATHS = ["/projects", "/work-samples"] as const;

const publishedStaticPaths = new Set<string>(PUBLISHED_STATIC_PATHS);
const unpublishedPaths = new Set<string>(UNPUBLISHED_PATHS);
const tradeDetailPath = /^\/trades\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeSeoPath(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0] ?? "/";
  return path === "/" ? "/" : path.replace(/\/+$/, "") || "/";
}

export function isIndexablePage(pathname: string): boolean {
  const path = normalizeSeoPath(pathname);
  if (unpublishedPaths.has(path)) return false;
  return publishedStaticPaths.has(path) || tradeDetailPath.test(path);
}

export function canonicalUrl(pathname: string): string {
  const path = normalizeSeoPath(pathname);
  return `${SITE_URL}${path === "/" ? "" : path}`;
}
