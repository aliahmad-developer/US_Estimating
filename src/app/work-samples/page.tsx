import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageShell from "@/components/layout/page-shell";
import { pageMetadata } from "@/lib/seo";
import WorkSamplesViewer from "@/features/work-samples/work-samples-viewer";
import "./work-samples.css";

const title = "Construction Estimating Work Samples";
const description =
  "Browse illustrative construction cost estimates and quantity takeoffs, including concrete, roofing, framing, finishes and MEP worksheets.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/work-samples",
});

export default function WorkSamplesPage() {
  return (
    <PageShell className="route-work-samples" breadcrumbs={[{ name: "Home", path: "/" }, { name: "Work Samples", path: "/work-samples" }]}>
      <main className="ws-page" id="top">
        <header className="ws-hero" aria-labelledby="ws-page-title">
          <div className="ws-wrap ws-hero-inner">
            <div className="ws-hero-copy">
              <nav className="design-breadcrumb ws-breadcrumb" aria-label="Breadcrumb"><Link href="/" prefetch={false}>Home</Link><span aria-hidden="true">/</span><span aria-current="page">Work Samples</span></nav>
              <div className="ws-hero-message">
                <p className="ws-eyebrow">CONSTRUCTION ESTIMATES & QUANTITY TAKEOFFS</p>
                <h1 id="ws-page-title">See the work <span>behind the numbers.</span></h1>
                <p className="ws-hero-description">Explore read-only examples of the worksheets we prepare for construction projects. Browse sample scopes, review quantities, and switch between worksheet views.</p>
                <a className="ws-hero-link" href="#sample-viewer">Explore sample worksheets <span aria-hidden="true">↓</span></a>
              </div>
            </div>
            <div className="ws-hero-graphic" aria-hidden="true">
              <div className="ws-graphic-grid"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div>
              <svg viewBox="0 0 320 190" fill="none" role="presentation"><path d="M31 155V37H284V155H31ZM31 66H284M31 97H284M31 128H284M105 37V155M201 37V155" stroke="currentColor" strokeWidth="1.3"/><path d="M42 80H91M118 80H185M215 80H267M42 111H91M118 111H164M216 111H255M42 140H91M118 140H183M215 140H264" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".15"/><path d="M208 23L230 23M219 12V34M23 164L39 164M279 162L294 162" stroke="#d68c48" strokeWidth="2"/></svg>
            </div>
          </div>
        </header>
        <WorkSamplesViewer />
        <section className="ws-closing"><div className="ws-wrap ws-closing-inner"><div><p className="ws-eyebrow">LET’S REVIEW YOUR SCOPE</p><h2>Need an estimate for your project?</h2><p>Send your drawings and requirements to request a tailored proposal.</p></div><Link href="/request-quote" prefetch={false}>Request a Quote <ArrowUpRight size={18} aria-hidden="true"/></Link></div></section>
      </main>
    </PageShell>
  );
}
