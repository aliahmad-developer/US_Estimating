import type { ReactNode } from "react";

/** Route shell only; header/footer live in the persistent root App Router layout. */
export default function PageShell({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div id="main-content" className={className}>
      {children}
    </div>
  );
}
