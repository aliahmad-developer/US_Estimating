import Link from "next/link";
import { ChevronDown, FileText, ShieldCheck } from "lucide-react";
import QuoteForm from "@/features/inquiries/components/quote-form";

const proposalSteps = [
  { short: "Submit", description: "Submit your project requirements" },
  { short: "Proposal", description: "Receive a custom proposal" },
  { short: "Approve", description: "Clarify any questions, then approve the scope before work begins" },
  { short: "Delivery", description: "Receive editable Excel estimates or other agreed deliverables" },
];

const proposalIntro = "We review the drawings or project link, then propose a project-specific scope, fee and delivery timeframe.";

function ProposalSteps() {
  return <ol className="rail-steps">{proposalSteps.map((step, index) => (
    <li key={step.short}><b>{String(index + 1).padStart(2, "0")}</b><span>{step.description}</span></li>
  ))}</ol>;
}

function MobileProposalProcess() {
  return (
    <details className="mobile-proposal-process">
      <summary>
        <span className="mobile-proposal-heading"><strong>What happens after your enquiry?</strong><ChevronDown size={19} aria-hidden="true" /></span>
        <span className="mobile-proposal-preview" aria-hidden="true">{proposalSteps.map((step, index) => (
          <span key={step.short}><b>{String(index + 1).padStart(2, "0")}</b>{step.short}</span>
        ))}</span>
      </summary>
      <div className="mobile-proposal-body"><p>{proposalIntro}</p><ProposalSteps /></div>
    </details>
  );
}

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
              <FileText size={20} strokeWidth={1.8} aria-hidden="true" />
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
          <MobileProposalProcess />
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
              <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />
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
                <p>{proposalIntro}</p>
                <ProposalSteps />
              </div>
            </div>

            <div className="quote-rail-support">
              <div className="rail-note">
                <h3>Need to ask a general question?</h3>
                <p>
                  Use the <Link href="/contact" prefetch={false}>Contact page</Link> instead
                  of preparing a project quotation request.
                </p>
              </div>
              <div className="rail-note">
                <h3>No published fixed fee</h3>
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
