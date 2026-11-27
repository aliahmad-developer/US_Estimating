import Link from "next/link";
import { ArrowRight, FileCheck } from "lucide-react";

import ServiceArtwork from "@/features/services/components/service-artwork";
import {
  serviceDefinitions,
  type ServiceDefinition,
} from "@/features/services/service-definitions";

const processIntroduction =
  "A practical outline of the work involved. The precise workflow changes with project size, trade coverage and available documents.";

export default function ServiceDetail({
  service,
}: {
  service: ServiceDefinition;
}) {
  return (
    <main id="top">
      <section
        className="editorial-hero service-hero"
        aria-labelledby="service-heading"
      >
        <div className="container">
          <div className="editorial-grid">
            <div className="editorial-copy">
              <nav className="design-breadcrumb" aria-label="Breadcrumb">
                <Link href="/" prefetch={false}>Home</Link>
                <span aria-hidden="true">/</span>
                <Link href="/services" prefetch={false}>Services</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{service.title}</span>
              </nav>
              <h1 id="service-heading">
                {service.heading.lead}
                <em>{service.heading.emphasis}</em>
              </h1>
              <p>{service.heroDescription}</p>
              <div className="hero-mini-links">
                <Link href="/request-quote" prefetch={false}>
                  Request a Quote <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={17} strokeWidth={1.8} /></span>
                </Link>
              </div>
            </div>
            <ServiceArtwork artwork={service.artwork} />
          </div>
        </div>
      </section>

      <nav className="service-routebar" aria-label="Explore our primary services">
        <div className="container">
          <span className="service-routebar-title">Explore our services</span>
          <div className="service-routebar-list">
            {serviceDefinitions.map((item) => {
              const current = item.slug === service.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  prefetch={false}
                  aria-current={current ? "page" : undefined}
                  className={current ? "current" : undefined}
                  data-ui-press="button"
                >
                  {item.shortTitle}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <section className="service-explainer" id="service-overview">
        <div className="container">
          <div className="explain-grid">
            <div>
              <span className="small-eyebrow">WHAT THIS SERVICE SUPPORTS</span>
              <h2>A useful picture of the work.</h2>
              <p>{service.overview}</p>
              <Link className="simple-link" href="/work-samples" prefetch={false}>
                See illustrative worksheet examples <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={17} strokeWidth={1.8} /></span>
              </Link>
            </div>
            <aside className="deliverable-card" id="typical-outputs">
              <span className="small-eyebrow">TYPICAL WORK &amp; OUTPUTS</span>
              <ul>
                {service.outputs.map((output) => (
                  <li key={output}>
                    <span aria-hidden="true" className="site-inline-icon"><FileCheck size={16} strokeWidth={1.8} /></span>
                    {output}
                  </li>
                ))}
              </ul>
              <p>Final scope and deliverables are agreed for each project.</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="service-process">
        <div className="container">
          <div className="portfolio-top">
            <div>
              <span className="small-eyebrow">WORKING APPROACH</span>
              <h2>From information to a clearer output.</h2>
            </div>
            <p>{processIntroduction}</p>
          </div>
          <div className="service-step-grid">
            {service.steps.map((step, index) => (
              <article key={step.title}>
                <span className="step-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="related-areas">
        <div className="container">
          <div className="related-flex">
            <div>
              <span className="small-eyebrow">CONNECTED SCOPES</span>
              <h2>Explore related areas.</h2>
              <div className="related-links">
                {service.related.map((related) => (
                  <Link key={related.label} href={related.href} prefetch={false} data-ui-press="card">
                    {related.label} <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={17} strokeWidth={1.8} /></span>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <span className="small-eyebrow">READY TO DISCUSS A PROJECT?</span>
              <p>
                Share the drawings, disciplines or time constraints you are working
                with. We can review the request and clarify the intended scope.
              </p>
              <Link className="outro-button" data-ui-press="button" href="/request-quote" prefetch={false}>
                Request a Project Quote <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={17} strokeWidth={1.8} /></span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
