import "./page-layout.css";

import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import ProjectsContent from "@/features/projects/projects-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Construction Estimating Project Portfolio",
  description:
    "Explore representative residential, commercial, and industrial construction estimating project experience.",
  path: "/projects",
  index: false,
});

export default function ProjectsPage() {
  return (
    <PageShell className="route-projects new-design">
      <ProjectsContent />
    </PageShell>
  );
}
