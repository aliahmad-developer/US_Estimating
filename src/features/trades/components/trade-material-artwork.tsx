import Image from 'next/image';
import ImageLoadingPlaceholder from '@/components/ui/image-loading-placeholder';
import { tradeArtworkPath } from '@/features/trades/data/trade-artwork-path';

export default function TradeMaterialArtwork({ slug, fourAcross = false }: { slug: string; fourAcross?: boolean }) {
  return (
    <span className="tv12-image-frame">
      <ImageLoadingPlaceholder />
      <Image
        src={tradeArtworkPath(slug)}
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
