/**
 * Approved US Estimating search-index publication policy.
 *
 * Mounted public routes belong in the index unless explicitly held back.
 * Keep the list in sync with actual src/app routes and published service slugs.
 * Trade slugs are derived from the same registry as the dynamic trade pages.
 */
import { trades, tradeHref } from "../features/trades/data/trades";

export const SITE_URL = "https://usestimating.com";

export const PUBLISHED_STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/privacy",
  "/request-quote",
  "/work-samples",
  "/services",
  "/services/construction-cost-estimating",
  "/services/quantity-takeoff",
  "/services/construction-scheduling",
  "/services/construction-planning",
  "/testimonials",
  "/trades",
] as const;

/** Projects remains the only explicitly unpublished mounted page. */
export const UNPUBLISHED_PATHS = ["/projects"] as const;

const publishedStaticPaths = new Set<string>(PUBLISHED_STATIC_PATHS);
const unpublishedPaths = new Set<string>(UNPUBLISHED_PATHS);
export const PUBLISHED_TRADE_PATHS = trades.map(tradeHref);
const publishedTradePaths = new Set(PUBLISHED_TRADE_PATHS);

export function normalizeSeoPath(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0] ?? "/";
  return path === "/" ? "/" : path.replace(/\/+$/, "") || "/";
}

export function isIndexablePage(pathname: string): boolean {
  const path = normalizeSeoPath(pathname);
  if (unpublishedPaths.has(path)) return false;
  return publishedStaticPaths.has(path) || publishedTradePaths.has(path);
}

export function canonicalUrl(pathname: string): string {
  const path = normalizeSeoPath(pathname);
  return `${SITE_URL}${path === "/" ? "" : path}`;
}
