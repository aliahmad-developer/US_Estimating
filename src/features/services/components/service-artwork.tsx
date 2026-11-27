import Image from "next/image";
import type { ServiceDefinition } from "@/features/services/service-definitions";

const heroImages: Record<ServiceDefinition["artwork"]["kind"], string> = {
  cost: "/visuals/service-construction-cost-estimating-hero.webp",
  quantity: "/visuals/service-quantity-takeoff-hero.webp",
  schedule: "/visuals/service-construction-scheduling-hero.webp",
  planning: "/visuals/service-construction-planning-hero.webp",
};

export default function ServiceArtwork({
  artwork,
}: {
  artwork: ServiceDefinition["artwork"];
}) {
  return (
    <div className="architecture-art service-art">
      <Image
        src={heroImages[artwork.kind]}
        alt={artwork.ariaLabel}
        fill
        preload
        sizes="(max-width: 700px) 100vw, (max-width: 1020px) 82vw, (max-width: 1280px) 46vw, 570px"
        quality={80}
        draggable={false}
        className="service-hero-image"
      />
    </div>
  );
}
