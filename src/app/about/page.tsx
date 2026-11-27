import "./page-layout.css";
import type { Metadata } from "next";
import RevealEffects from "@/components/effects/reveal-effects";
import PageShell from "@/components/layout/page-shell";
import AboutContent from "@/features/about/about-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Our Construction Estimating Team",
  description:
    "Learn about US Estimating and our construction cost estimating, quantity takeoff, scheduling, and planning services.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PageShell className="route-about page-about" breadcrumbs={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]}>
      <AboutContent />
      <RevealEffects route="about" />
    </PageShell>
  );
}
