import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, Send } from "lucide-react";
import PageShell from "@/components/layout/page-shell";
import { pageMetadata } from "@/lib/seo";
import WorkSamplesViewer from "@/features/work-samples/work-samples-viewer";
import "@/styles/base/breadcrumb-typography.css";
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
                <a className="ws-hero-link" href="#sample-viewer">Explore sample worksheets <span aria-hidden="true" className="site-inline-icon site-action-icon site-action-icon--down"><ArrowDown size={16} strokeWidth={1.8} /></span></a>
              </div>
            </div>
            <picture className="ws-hero-graphic">
              <source
                media="(min-width: 761px)"
                type="image/webp"
                srcSet="/images/work-samples/estimating-workbook-640.webp 640w, /images/work-samples/estimating-workbook-1024.webp 1024w"
                sizes="(max-width: 950px) 260px, 340px"
              />
              <img
                src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                width={1024}
                height={768}
                alt=""
                loading="eager"
                decoding="async"
              />
            </picture>
          </div>
        </header>
        <WorkSamplesViewer />
        <section className="ws-closing"><div className="ws-wrap ws-closing-inner"><div><p className="ws-eyebrow">LET’S REVIEW YOUR SCOPE</p><h2>Need an estimate for your project?</h2><p>Send your drawings and requirements to request a tailored proposal.</p></div><Link href="/request-quote" prefetch={false} data-ui-press="button">Request a Quote <Send size={18} aria-hidden="true" strokeWidth={1.8}/></Link></div></section>
      </main>
    </PageShell>
  );
}
