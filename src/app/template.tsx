import { ViewTransition } from "react";
import type { ReactNode } from "react";
/** App Router template remounts on navigation. The shared header and footer
 *  are outside the template so they never crossfade or flicker. */
export default function PageTemplate({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="route-enter" exit="route-exit" default="none">
      <div className="route-stage">{children}</div>
    </ViewTransition>
  );
}
