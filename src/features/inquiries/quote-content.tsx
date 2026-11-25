import Link from "next/link";
import QuoteForm from "@/features/inquiries/components/quote-form";

export default function QuoteContent() {
  return (
    <main id="top">
      <section aria-labelledby="page-title" className="inner-hero">
        <div className="container">
          <nav className="design-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Request a Quote</span>
          </nav>
          <div className="eyebrow">PROJECT ENQUIRIES</div>
          <h1 id="page-title">Request a project quote.</h1>
          <p>
            Tell us about your project and include its drawings or
            specifications. We will review the scope and prepare a proposal for
            your approval.
          </p>
          <div className="quote-prep" aria-label="What you need to request a quote">
            <span className="quote-prep-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M8 3h8l4 4v14H4V3zM16 3v5h4M8 13h8M8 17h5" />
              </svg>
            </span>
            <div>
              <strong>Have your project information ready</strong>
              <small>Project scope and drawings — either a file upload or a document link.</small>
            </div>
          </div>
        </div>
      </section>

      <section className="quote-main">
        <div className="container quote-layout">
          <div className="form-panel">
            <div className="form-badge">Your project, your proposal</div>
            <div className="quote-form-title">
              <h2>Project details</h2>
              <span className="quote-brief-label" aria-hidden="true">
                PROJECT BRIEF / 01
              </span>
            </div>
            <p className="form-intro">
              Share a few project details and your plans. We&apos;ll review the
              documents before quoting.
            </p>
            <div className="quote-context">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>
                No work begins until you approve our proposal. For general
                questions, <Link href="/contact" prefetch={false}>contact our team</Link>.
              </span>
            </div>
            <div className="quote-wizard-progress" aria-label="Project quote form progress" hidden>
              <div className="wizard-progress-top">
                <strong id="quote-progress-title">Your contact</strong>
                <span id="quote-progress-count" aria-live="polite">Step 1 of 3</span>
              </div>
              <div className="wizard-segments" aria-hidden="true">
                <i className="is-current" /><i /><i />
              </div>
              <p id="quote-progress-context">Tell us how to reach you about the project.</p>
            </div>
            <QuoteForm />
          </div>

          {/* The aside stretches to the form's full height. Only the process
              inside it sticks, so the notes do not make the sticky element taller
              than a laptop viewport. Its sticky boundary is the form's end. */}
          <aside aria-label="Proposal information" className="quote-rail">
            <div className="quote-rail-process">
              <div className="rail-title-strip">
                <span className="rail-title-dot" aria-hidden="true" />
                YOUR PROPOSAL PROCESS
                <span className="rail-title-rule" aria-hidden="true" />
              </div>
              <div className="rail-card">
                <div className="eyebrow light" style={{ marginBottom: "17px" }}>
                  Next steps
                </div>
                <h3>What happens after your enquiry?</h3>
                <p>
                  We review the drawings or project link, then propose a
                  project-specific scope, fee and delivery timeframe.
                </p>
                <ol className="rail-steps">
                  <li><b>01</b><span>Submit your project requirements</span></li>
                  <li><b>02</b><span>Receive a custom proposal</span></li>
                  <li>
                    <b>03</b>
                    <span>Clarify any questions, then approve the scope before work begins</span>
                  </li>
                  <li>
                    <b>04</b>
                    <span>Receive editable Excel estimates or other agreed deliverables</span>
                  </li>
                </ol>
              </div>
            </div>

            <div className="quote-rail-support">
              <div className="rail-note">
                <h4>Need to ask a general question?</h4>
                <p>
                  Use the <Link href="/contact" prefetch={false}>Contact page</Link> instead
                  of preparing a project quotation request.
                </p>
              </div>
              <div className="rail-note">
                <h4>No published fixed fee</h4>
                <p>
                  Quotes are tailored to the project&apos;s scope and drawings, with
                  no obligation to proceed. Custom breakdowns and formats can
                  be discussed before approval.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
