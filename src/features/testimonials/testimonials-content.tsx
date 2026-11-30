"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

type ClientAccount = {
  name: string;
  affiliation: string;
  topic: string;
  summary: string;
};

/**
 * Paraphrased client accounts carried forward from the approved testimonials
 * design snapshot. These are summaries, not verbatim testimonials or ratings.
 */
const accounts: readonly ClientAccount[] = [
  {
    name: "Mike",
    affiliation: "CECO Concrete Construction / Tribco",
    topic: "Deadlines · Detail",
    summary:
      "Describes receiving detailed takeoffs by the agreed dates, with prompt replies and information useful for pricing future projects.",
  },
  {
    name: "Bennie Edgerson",
    affiliation: "Bennie Daye Services Inc., New York",
    topic: "Repeat work · Bids",
    summary:
      "Discusses a continuing estimating relationship, multiple bids supported, responsive service, and confidence in the work.",
  },
  {
    name: "Patricia Dziuk",
    affiliation: "WBE Contractor, California",
    topic: "Problem solving",
    summary:
      "Highlights help reconciling conflicting drawings and obtaining clarified estimate information for an urgent project.",
  },
  {
    name: "Nick Merrin",
    affiliation: "Specialty Commercial Contractors, Georgia",
    topic: "Customization",
    summary:
      "Praises response times, detail-oriented estimating and willingness to tailor estimates to the team’s needs.",
  },
  {
    name: "Tom Spaeth",
    affiliation: "Director",
    topic: "Cost estimating",
    summary:
      "Reports being pleased with the cost work prepared from residential package drawings.",
  },
  {
    name: "Carmine Molisse",
    affiliation: "Director",
    topic: "Clear breakdowns",
    summary:
      "Found the explanatory breakdown helpful in finalizing numbers and expressed interest in future projects.",
  },
  {
    name: "Mike Karame",
    affiliation: "Express Quality Construction Ltd., Canada",
    topic: "Communication",
    summary:
      "Describes timely communication, high-quality estimate work, and responsive adjustments when changes were requested.",
  },
  {
    name: "Ricky",
    affiliation: "Ricky Can Build It LLC",
    topic: "Bid preparation",
    summary:
      "Explains that his team adjusted the estimate to match its specifications and went on to win the bid.",
  },
  {
    name: "Jody S. Toole",
    affiliation: "Georgia Environmental Group",
    topic: "Takeoffs · Support",
    summary:
      "Recommends the estimating and takeoff work for accuracy, responsiveness and an easy working relationship.",
  },
  {
    name: "Mick",
    affiliation: "BAKS",
    topic: "Presentation",
    summary:
      "Was pleased with the takeoff presentation and indicated an intention to request help on future projects.",
  },
  {
    name: "Tim",
    affiliation: "Project Manager, Long Boston",
    topic: "Professionalism",
    summary:
      "Describes responsive service and professional estimating work and recommends the team to others.",
  },
];

const pad = (value: number) => String(value).padStart(2, "0");

// Editorial ornament only: the accounts below are paraphrases, not quotations.
function ReviewMark() {
  return (
    <svg className="utr-review-mark" viewBox="0 0 64 48" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M27 0v8C15 12 11 18 11 24h13v24H0V25C0 12 10 3 27 0ZM64 0v8C52 12 48 18 48 24h13v24H37V25C37 12 47 3 64 0Z" />
    </svg>
  );
}

function ArrowIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;
  return <Icon size={23} strokeWidth={1.8} aria-hidden="true" />;
}

export default function TestimonialsContent() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous">("next");
  const gesture = useRef<{ pointerId: number; x: number; y: number } | null>(null);

  const move = useCallback((step: number) => {
    setDirection(step > 0 ? "next" : "previous");
    setIndex((current) => (current + step + accounts.length) % accounts.length);
  }, []);

  const jump = useCallback((next: number) => {
    setDirection(next >= index ? "next" : "previous");
    setIndex(Math.max(0, Math.min(accounts.length - 1, next)));
  }, [index]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jump(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jump(accounts.length - 1);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if ((event.target as HTMLElement).closest("a, button, summary")) return;

    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    // Pointer capture makes desktop drags reliable even when leaving the card.
    // touch-action: pan-y allows vertical page scroll to cancel the gesture.
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const origin = gesture.current;
    if (!origin || event.pointerId !== origin.pointerId) return;
    gesture.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) >= 54 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      move(dx < 0 ? 1 : -1);
    }
  }

  const current = accounts[index];

  return (
    <main className="testimonials-page" id="top">
      <section className="utr-hero" aria-labelledby="utr-page-title">
        <div className="container utr-container">
          <nav className="design-breadcrumb utr-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Client Reviews</span>
          </nav>
          <div className="utr-hero-grid">
            <div className="utr-hero-copy">
              <h1 id="utr-page-title">They judged the work after the drawings became numbers.</h1>
              <p>
                Reviews from contractors, estimators and project teams about
                turnaround, clarity, communication and the usefulness of completed estimates.
              </p>
            </div>
            <aside className="utr-hero-aside" aria-label="About the client accounts">
              <div className="utr-register-top">
                <span>Feedback register</span>
                <span>US / CLIENTS</span>
              </div>
              <p className="utr-register-statement">
                Detail matters.<br />
                <em>So does the working relationship.</em>
              </p>
              <div className="utr-register-divider" aria-hidden="true"><span /></div>
              <div className="utr-register-bottom">
                <span>Feedback on delivered estimates, takeoffs and collaboration.</span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="utr-feature" id="featured-reviews" aria-labelledby="utr-feature-title">
        <div className="container utr-container">
          <div className="utr-section-heading">
            <div>
              <h2 id="utr-feature-title">From the client&apos;s side of the desk.</h2>
              <p>Summarized client feedback, one account at a time, with the details that mattered to each team.</p>
            </div>
          </div>

          <div className="utr-carousel" role="region" aria-roledescription="carousel" aria-label="Client review summaries">
            <div className="utr-carousel-toolbar">
              <span><span className="utr-mini-dot" aria-hidden="true" /> Client experience</span>
              <span>Featured account</span>
            </div>

            <div
              className="utr-carousel-stage"
              tabIndex={0}
              aria-label="Client reviews. Use left and right arrow keys or swipe horizontally to change accounts."
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => { gesture.current = null; }}
              onLostPointerCapture={() => { gesture.current = null; }}
            >
              <div className="utr-carousel-number-panel" aria-hidden="true">
                <span className="utr-number-label">Review file</span>
                <span className="utr-large-index">{pad(index + 1)}</span>
                <span className="utr-number-trace"><i /></span>
                <span className="utr-number-topic">{current.topic}</span>
              </div>
              {/* All slides share one grid cell. Inactive slides reserve the longest
                  account's natural height, without appearing or entering the a11y tree. */}
              {accounts.map((account, accountIndex) => {
                const active = accountIndex === index;
                return (
                  <article
                    key={account.name}
                    className={`utr-feature-account${active ? ` utr-enter-${direction}` : ""}`}
                    data-active={active}
                    aria-hidden={!active}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Review ${accountIndex + 1} of ${accounts.length}`}
                  >
                    <div className="utr-review-body">
                      <ReviewMark />
                      <span className="utr-sr-only">{account.topic}</span>
                      <p className="utr-account-summary">{account.summary}</p>
                    </div>
                    <div className="utr-account-footer">
                      <div className="utr-person">
                        <strong>{account.name}</strong>
                        <span>{account.affiliation}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="utr-carousel-footer">
              <div className="utr-carousel-position">
                <span aria-hidden="true" className="utr-position-numerals">
                  <strong>{pad(index + 1)}</strong> <span>/ {pad(accounts.length)}</span>
                </span>
                <span className="utr-progress-track" aria-hidden="true">
                  <span style={{ transform: `scaleX(${(index + 1) / accounts.length})` }} />
                </span>
                <span className="utr-sr-only" role="status" aria-live="polite" aria-atomic="true">
                  Review {index + 1} of {accounts.length}: {current.name}
                </span>
              </div>
              <p className="utr-gesture-hint">Swipe, drag, or use the arrows</p>
              <div className="utr-nav-buttons">
                <button type="button" data-ui-press="button" onClick={() => move(-1)} aria-label="Previous client account">
                  <ArrowIcon direction="left" />
                </button>
                <button type="button" data-ui-press="button" onClick={() => move(1)} aria-label="Next client account">
                  <ArrowIcon />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="utr-next-step" aria-labelledby="utr-cta-title">
        <div className="container utr-container">
          <div className="utr-cta-panel">
            <div className="utr-cta-copy">
              <h2 id="utr-cta-title">Have drawings ready for your next bid?</h2>
              <p>Send us your project details and documents. We’ll review the scope and prepare a proposal for your approval.</p>
            </div>
            <div className="utr-cta-links">
              <Link href="/request-quote" prefetch={false} className="utr-cta-button" data-ui-press="button">
                Request a project quote <Send size={23} strokeWidth={1.8} aria-hidden="true" />
              </Link>
              <Link href="/contact" prefetch={false} className="utr-cta-textlink">
                Ask a general question <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
