import "./page-layout.css";

import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import ProjectsContent from "@/features/projects/projects-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Construction Estimating Project Examples",
  description:
    "Explore illustrative residential, commercial, and industrial examples of construction estimating, including sample values and scope.",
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
