/** Shared trade-image resolver for the directory and trade detail pages.
 * These paths match the approved image versions already in public/images.
 * Do not copy the image files into this patch or introduce a new cache URL.
 */
export function tradeArtworkPath(slug: string): string {
  if (slug === 'mechanical') return `/images/trades-v12-1/${slug}.webp`;
  if (slug === 'furnishings' || slug === 'special-construction') {
    return `/images/trades-v12/${slug}.webp`;
  }
  return `/images/trades-v11/${slug}.webp`;
}
