import type { ReactNode } from "react";
import { canonicalUrl } from "@/lib/seo-policy";

type Crumb = { name: string; path: string };

/** Route shell only; header/footer live in the persistent root App Router layout. */
export default function PageShell({
  className,
  children,
  breadcrumbs,
}: {
  className: string;
  children: ReactNode;
  breadcrumbs?: readonly Crumb[];
}) {
  const schema =
    breadcrumbs && breadcrumbs.length >= 2
      ? {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map(({ name, path }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            item: canonicalUrl(path),
          })),
        }
      : null;
  return (
    <>
      <div id="main-content" className={className} tabIndex={-1}>
        {children}
      </div>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  );
}
