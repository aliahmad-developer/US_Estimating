/** Shared trade-image resolver for the directory and trade detail pages. */
export function tradeArtworkPath(slug: string): string {
  return `/images/trades/${slug}.webp`;
}
