'use client';

import { useState } from 'react';
import Image from 'next/image';

type ToolName = 'bluebeam' | 'planswift' | 'callidus' | 'rsmeans' | 'autocad' | 'project';

type Brand = { file: string; shape: 'symbol' | 'wide'; product: string; width: number; height: number };

/* Brand image data is stored under /public/brand-logos; no logos are drawn in JSX. */
const BRAND_ASSETS: Record<ToolName, Brand> = {
  bluebeam: { file: '/brand-logos/bluebeam.webp', shape: 'symbol', product: 'Bluebeam', width: 600, height: 600 },
  planswift: { file: '/brand-logos/planswift-current.webp', shape: 'wide', product: 'PlanSwift', width: 1496, height: 301 },
  callidus: { file: '/brand-logos/callidus.webp', shape: 'symbol', product: 'Callidus', width: 512, height: 512 },
  rsmeans: { file: '/brand-logos/gordian.webp', shape: 'symbol', product: 'RSMeans Data by Gordian', width: 600, height: 600 },
  autocad: { file: '/brand-logos/autocad.svg', shape: 'symbol', product: 'AutoCAD', width: 64, height: 64 },
  project: { file: '/brand-logos/microsoft-project.svg', shape: 'symbol', product: 'Microsoft Project', width: 64, height: 64 },
};

export default function ToolBrand({ name, title, description }: { name: ToolName; title: string; description: string }) {
  const asset = BRAND_ASSETS[name];
  const src = asset.file;
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleError = () => {
    setImageReady(false);
    setImageFailed(true);
  };

  return (
    <div className={`tool-mark tool-brand-card tool-brand-card--${name}`}>
      <span className={`tool-brand-media tool-brand-media--${asset.shape}`}>
        {!imageReady && (
          <span className="tool-brand-fallback" aria-hidden="true">{title}</span>
        )}
        {!imageFailed && (
          <Image
            src={src}
            alt=""
            width={asset.width}
            height={asset.height}
            sizes="112px"
            quality={80}
            unoptimized={asset.file.endsWith('.svg')}
            draggable={false}
            loading="lazy"
            onDragStart={(event) => event.preventDefault()}
            onLoad={() => setImageReady(true)}
            onError={handleError}
            // The complete vendor asset is shown without cropping or distortion.
            // The product name remains accessible as the text title beside it.
            style={{ visibility: imageReady ? 'visible' : 'hidden' }}
          />
        )}
      </span>
      <span className="tool-brand-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
    </div>
  );
}
