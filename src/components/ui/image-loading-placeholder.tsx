import { ImageIcon } from "lucide-react";

/** Visual-only loading affordance rendered beneath an opaque image. */
export default function ImageLoadingPlaceholder() {
  return (
    <span className="image-loading-placeholder" aria-hidden="true">
      <ImageIcon size={22} strokeWidth={1.6} />
      <span>Loading image…</span>
    </span>
  );
}
