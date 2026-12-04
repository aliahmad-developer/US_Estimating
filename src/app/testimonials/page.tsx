import "./page-layout.css";
import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import TestimonialsContent from "@/features/testimonials/testimonials-content";
import { pageMetadata } from "@/lib/seo";
import "@/features/testimonials/testimonials.css";

export const metadata: Metadata = pageMetadata({
  title: "Client Reviews & Testimonials",
  description:
    "Explore 11 client feedback summaries about US Estimating's construction estimates, quantity takeoffs, deadlines, and working relationships.",
  path: "/testimonials",
});

export default function TestimonialsPage() {
  return (
    <PageShell
      className="route-testimonials"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Client Reviews", path: "/testimonials" },
      ]}
    >
      <TestimonialsContent />
    </PageShell>
  );
}
