import "./page-layout.css";
import type { Metadata } from "next";
import RevealEffects from "@/components/effects/reveal-effects";
import PageShell from "@/components/layout/page-shell";
import HomeContent from "@/features/home/home-content";
import { pageMetadata } from "@/lib/seo";
import "@/features/home/homepage-mobile.css";

export const metadata: Metadata = pageMetadata({
  title: "Construction Estimating & Quantity Takeoffs",
  description:
    "Detailed construction cost estimates, material takeoffs, schedules, and planning documents prepared for construction professionals.",
  path: "/",
});

export default function Page() {
  return (
    <PageShell className="route-home home">
      <HomeContent />
      <RevealEffects route="home" />
    </PageShell>
  );
}
