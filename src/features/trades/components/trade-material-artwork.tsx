import Image from 'next/image';
import ImageLoadingPlaceholder from '@/components/ui/image-loading-placeholder';

/**
 * Keep approved V11 assets untouched. New full-resolution artwork has unique
 * V12 URLs, avoiding cached, outdated responses for the revised illustrations.
 * The containing link supplies the accessible name; this image is decorative.
 */
const v12Artwork = new Set(['furnishings', 'special-construction']);

export default function TradeMaterialArtwork({ slug, fourAcross = false }: { slug: string; fourAcross?: boolean }) {
  // Only Mechanical changes in V12.1; don't duplicate the other 20 assets.
  const version = slug === 'mechanical' ? 'trades-v12-1' : v12Artwork.has(slug) ? 'trades-v12' : 'trades-v11';
  return (
    <span className="tv12-image-frame">
      <ImageLoadingPlaceholder />
      <Image
        src={`/images/${version}/${slug}.webp`}
        alt=""
        fill
        sizes={fourAcross
          ? '(max-width: 359px) 42vw, (max-width: 639px) 46vw, (max-width: 1099px) 48vw, (max-width: 1599px) 24vw, 350px'
          : '(max-width: 359px) 42vw, (max-width: 639px) 46vw, (max-width: 1099px) 48vw, (max-width: 1599px) 32vw, 420px'}
        quality={82}
        loading="lazy"
        draggable={false}
        className="tv12-image"
      />
    </span>
  );
}
