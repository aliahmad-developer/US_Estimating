import "./page-layout.css";
import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import TradesContent from "@/features/trades/components/trades-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Construction Trades & CSI Divisions",
  description:
    "Explore construction trade categories covered by US Estimating for cost estimates and material takeoffs.",
  path: "/trades",
});

export default function TradesPage() {
  return (
    <PageShell
      className="route-trades new-design"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Trades", path: "/trades" },
      ]}
    >
      <TradesContent />
    </PageShell>
  );
}
