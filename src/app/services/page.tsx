import "./page-layout.css";
import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import ServicesContent from "@/features/services/components/services-content";
import { pageMetadata } from "@/lib/seo";
import "@/features/services/services-overview.css";

export const metadata: Metadata = pageMetadata({
  title: "Construction Estimating Services",
  description:
    "Explore US Estimating's construction cost estimating, quantity takeoff, construction scheduling, and project planning services.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <PageShell
      className="route-services"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]}
    >
      <ServicesContent />
    </PageShell>
  );
}
