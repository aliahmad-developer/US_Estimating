import "./page-layout.css";
import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import QuoteContent from "@/features/inquiries/quote-content";
import { pageMetadata } from "@/lib/seo";

// Load the quote-specific overrides after the shared site styles.
import "@/features/inquiries/quote-refinements.css";

export const metadata: Metadata = pageMetadata({
  title: "Request a Construction Estimate Quote",
  description:
    "Share your project requirements with US Estimating to request a tailored proposal for estimating, takeoffs, scheduling, or planning.",
  path: "/request-quote",
});

/** The existing QuoteForm retains all validation and submission behavior. */
export default function RequestQuotePage() {
  return (
    <PageShell
      className="route-quote"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Request a Quote", path: "/request-quote" },
      ]}
    >
      <QuoteContent />
    </PageShell>
  );
}
