/* eslint-disable @next/next/no-img-element -- Technical diagrams remain SVG to preserve sharp detail with a smaller payload. */
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Send } from "lucide-react";
import ProcessTimeline from "@/features/home/components/process-timeline";
import HomeServiceGrid from "@/features/home/components/service-grid";
import HomeSamplesGallery from "@/features/home/components/samples-gallery";
export default function HomeContent() {
  return (
    <>
      <main id={"top"}>
        <section aria-labelledby={"hero-title"} className={"hero"}>
          <div className={"container hero-content"}>
            <div className={"hero-copy"}>
              <div className={"eyebrow"}>
                {"Construction estimating & takeoffs"}
              </div>
              <h1 id={"hero-title"}>
                {"\n              Construction estimates"}
                <br />
                <span>{"you can "}</span>
                <em>{"build on."}</em>
              </h1>
              <p>
                {
                  "\n              US Estimating prepares detailed cost estimates, material takeoffs,\n              schedules, and project planning documents for construction\n              professionals.\n            "
                }
              </p>
              <div className={"hero-actions"}>
                <Link
                  className={"button button-primary hero-primary"} data-ui-press="button"
                  href={"/request-quote"}
                  prefetch={false}
                >
                  {"Start with a quote "}
                  <Send className="arrow-ico" size={18} strokeWidth={1.8} aria-hidden="true" />
                </Link>
                <Link
                  className={"hero-text-link"}
                  href={"/work-samples"}
                  prefetch={false}
                >
                  {"View Work Samples\n                "}
                  <ArrowRight className="arrow-ico" size={18} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>
              <div className={"hero-aside"}>
                <span></span>
                {
                  "Professional estimating documents • Project-specific\n              proposals\n            "
                }
              </div>
            </div>
            <div className={"hero-art"}>
              <div className={"blueprint-stage"}>
                <Image
                  alt={
                    "Estimator worktable with dimensioned architectural plans, tape measure, drafting ruler, pen and calculator"
                  }
                  className={"hero-site-photo"}
                  draggable={false}
                  preload
                  fill
                  placeholder="blur"
                  blurDataURL="data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADwAQCdASoKAAcAAwBSJaACdAD0pfW2Y/AA/u/gRGKQ7MxAlHSwFqVcxHoD2H3ETMcys5+ZRhIApQFjPIa+ASScZl/+HcUifarGTfAkAAA="
                  style={{ zIndex: 1 }}
                  quality={75}
                  sizes="(max-width: 870px) calc(100vw - 38px), (max-width: 1280px) 48vw, (max-width: 1920px) 590px, (max-width: 2800px) 34vw, 1260px"
                  src={"/visuals/estimating-desk.webp"}
                />
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label={"Find the right starting point"}
          className={"pathways"}
        >
          <div className={"container pathways-grid"}>
            <div className={"pathways-heading"}>
              <span>{"FIND YOUR STARTING POINT"}</span>
              <strong>{"What do you need?"}</strong>
            </div>
            <Link
              className={"pathway"}
              href={"/services/construction-cost-estimating"}
              prefetch={false}
            >
              <span className={"pathway-number"}>{"01"}</span>
              <span>
                {"Cost estimate "}
                <small>{"Budgets & bids"}</small>
              </span>
              <span aria-hidden={"true"} className={"pathway-arrow"}></span>
            </Link>
            <Link
              className={"pathway"}
              href={"/services/quantity-takeoff"}
              prefetch={false}
            >
              <span className={"pathway-number"}>{"02"}</span>
              <span>
                {"Quantity takeoffs "}
                <small>{"Measured materials"}</small>
              </span>
              <span aria-hidden={"true"} className={"pathway-arrow"}></span>
            </Link>
            <Link className={"pathway"} href={"/trades"} prefetch={false}>
              <span className={"pathway-number"}>{"03"}</span>
              <span>
                {"Trade coverage "}
                <small>{"20 divisions"}</small>
              </span>
              <span aria-hidden={"true"} className={"pathway-arrow"}></span>
            </Link>
            <Link className={"pathway"} href={"/work-samples"} prefetch={false}>
              <span className={"pathway-number"}>{"04"}</span>
              <span>
                {"Work samples "}
                <small>{"Document previews"}</small>
              </span>
              <span aria-hidden={"true"} className={"pathway-arrow"}></span>
            </Link>
          </div>
        </section>

        <section
          aria-label={"From drawing to estimate"}
          className={"story-sequence"}
          data-scroll-story={""}
          id={"our-approach"}
        >
          <div className={"story-sticky"}>
            <div
              aria-hidden={"true"}
              className={"story-background-structure"}
            ></div>
            <div className={"container story-main"}>
              <div className={"story-topline"}>
                <span>{"THE WORK BEHIND THE NUMBERS"}</span>
                <span>
                  {"DRAWINGS "}
                  <b aria-hidden="true" className="site-inline-icon"><ArrowRight size={14} strokeWidth={1.8} /></b>
                  {" TAKEOFFS "}
                  <b aria-hidden="true" className="site-inline-icon"><ArrowRight size={14} strokeWidth={1.8} /></b>
                  {" ESTIMATES"}
                </span>
              </div>
              <div className={"story-copy-zone"}>
                <div
                  className={"story-chapter story-first is-active"}
                  data-story-chapter={"0"}
                >
                  <div className={"story-number"}>{"01 / 03  —  DRAWINGS"}</div>
                  <h2>
                    {"Every estimate"}
                    <br />
                    {"starts "}
                    <em>{"here."}</em>
                  </h2>
                  <p>
                    {
                      "Plans, specifications and project scope set the foundation for a useful estimate."
                    }
                  </p>
                </div>
                <div
                  className={"story-chapter story-second"}
                  data-story-chapter={"1"}
                >
                  <div className={"story-number"}>
                    {"02 / 03  —  QUANTITIES"}
                  </div>
                  <h2>
                    {"Turn detail"}
                    <br />
                    {"into "}
                    <em>{"measures."}</em>
                  </h2>
                  <p>
                    {
                      "Identify and quantify relevant work items and material requirements from the supplied documents."
                    }
                  </p>
                </div>
                <div
                  className={"story-chapter story-third"}
                  data-story-chapter={"2"}
                >
                  <div className={"story-number"}>
                    {"03 / 03  —  DELIVERABLES"}
                  </div>
                  <h2>
                    {"Make every"}
                    <br />
                    {"number "}
                    <em>{"count."}</em>
                  </h2>
                  <p>
                    {
                      "Organized cost and quantity documents give your team a more practical starting point for decisions."
                    }
                  </p>
                </div>
                <div className={"story-permanent-action"}>
                  <Link href={"/work-samples"} prefetch={false}>
                    {"Explore document examples "}
                    <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={16} strokeWidth={1.8} /></span>
                  </Link>
                </div>
              </div>
              <div aria-hidden={"true"} className={"story-visual-zone"}>
                <div className={"story-blueprint"}>
                  <img
                    src={"/visuals/story-architectural-plan.svg"}
                    className={"story-plan-image"}
                    alt={""}
                    decoding={"async"}
                    draggable={false}
                    loading={"lazy"}
                  />
                </div>
                <div className={"story-takeoff"}>
                  <img
                    src={"/visuals/story-quantity-takeoff.svg"}
                    className={"story-takeoff-image"}
                    alt={""}
                    decoding={"async"}
                    draggable={false}
                    loading={"lazy"}
                  />
                </div>
                <div
                  className={"story-spreadsheet story-deliverable-illustration"}
                  aria-label={"Illustrated takeoff summary document"}
                >
                  <img
                    src={"/visuals/story-deliverables-register.svg"}
                    alt={
                      "Stylized measured takeoff summary sheet with organized document rows and checked quantities"
                    }
                    decoding={"async"}
                    draggable={false}
                    loading={"lazy"}
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            aria-label={"Our approach in three steps"}
            className={"story-mobile"}
          >
            <div className={"container"}>
              <div className={"story-mobile-kicker"}>{"HOW WE WORK"}</div>
              <h2>{"From plan to proposal-ready documents."}</h2>
              <div className={"story-mobile-steps"}>
                <article>
                  <span>{"01 / DRAWINGS"}</span>
                  <h3>{"Start with the plans."}</h3>
                  <p>
                    {"Review drawings, specifications and the scope of work."}
                  </p>
                  <div className={"story-mobile-art"}>
                    <picture>
                      <source media="(max-width: 870px)" srcSet="/visuals/story-architectural-plan-mobile.webp" />
                      <img
                        src="/visuals/story-architectural-plan.svg"
                        alt={
                          "Measured floor plan showing dimensions of 36 by 24 feet"
                        }
                        decoding={"async"}
                        draggable={false}
                        loading={"lazy"}
                      />
                    </picture>
                  </div>
                </article>
                <article>
                  <span>{"02 / TAKEOFFS"}</span>
                  <h3>{"Measure what matters."}</h3>
                  <p>
                    {
                      "Quantify the relevant materials and construction activities."
                    }
                  </p>
                  <div className={"story-mobile-art"}>
                    <picture>
                      <source media="(max-width: 870px)" srcSet="/visuals/story-quantity-takeoff-mobile.webp" />
                      <img
                        src="/visuals/story-quantity-takeoff.svg"
                        alt={
                          "Annotated floor plan with quantity takeoff register"
                        }
                        decoding={"async"}
                        draggable={false}
                        loading={"lazy"}
                      />
                    </picture>
                  </div>
                </article>
                <article>
                  <span>{"03 / ESTIMATES"}</span>
                  <h3>{"Deliver organized detail."}</h3>
                  <p>
                    {
                      "Prepare structured estimate or takeoff documents for review."
                    }
                  </p>
                  <div
                    className={"story-mobile-register"}
                    aria-label={
                      "Takeoff register listing slab area 864 square feet, perimeter 120 linear feet, and selected bay 288 square feet"
                    }
                  >
                    <div>
                      <span>{"DESCRIPTION"}</span>
                      <span>{"QUANTITY"}</span>
                    </div>
                    <div>
                      <span>{"Floor slab"}</span>
                      <b>{"864 SF"}</b>
                    </div>
                    <div>
                      <span>{"Perimeter"}</span>
                      <b>{"120 LF"}</b>
                    </div>
                    <div>
                      <span>{"Selected bay"}</span>
                      <b>{"288 SF"}</b>
                    </div>
                  </div>
                </article>
              </div>
              <Link
                className={"story-mobile-cta"}
                href={"/work-samples"}
                prefetch={false}
              >
                {"View document examples "}
                <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={16} strokeWidth={1.8} /></span>
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby={"services-heading"}
          className={"section services"}
          id={"services"}
        >
          <div className={"container"}>
            <div className={"section-heading"} data-reveal={""}>
              <div>
                <div className={"eyebrow"}>{"What we do"}</div>
                <h2 id={"services-heading"}>
                  {"\n                The expertise behind"}
                  <br />
                  {"every informed bid.\n              "}
                </h2>
              </div>
              <p>
                {
                  "\n              Find the right support for your project, from cost breakdowns and\n              measured quantities to planning and scheduling.\n            "
                }
              </p>
            </div>
            <div className={"estimating-proof"} data-reveal={""}>
              <div className={"estimating-proof-art"}>
                <picture>
                  <source media="(max-width: 870px)" srcSet="/visuals/takeoff-plan-mobile.webp" />
                  <img
                    alt="Example dimensioned building plan with highlighted takeoff zones and itemized quantity measurements"
                    decoding="async"
                    draggable={false}
                    loading="lazy"
                    src="/visuals/takeoff-plan.svg"
                  />
                </picture>
              </div>
              <div className={"estimating-proof-copy"}>
                <span className={"proof-eyebrow"}>
                  {"THE METHOD BEHIND THE ESTIMATE"}
                </span>
                <h3>
                  {"Not a number pulled"}
                  <br />
                  {"out of thin air."}
                </h3>
                <p>
                  {
                    "Drawings become measurable scopes. Quantities are checked against the supplied documents before they become usable estimating records."
                  }
                </p>
                <div className={"proof-measures"}>
                  <div>
                    <b>{"01"}</b>
                    <span>{"READ THE PLANS"}</span>
                    <small>{"Scale & specification review"}</small>
                  </div>
                  <div>
                    <b>{"02"}</b>
                    <span>{"MEASURE THE SCOPE"}</span>
                    <small>{"SF / LF / CY / EA"}</small>
                  </div>
                  <div>
                    <b>{"03"}</b>
                    <span>{"ORGANIZE THE OUTPUT"}</span>
                    <small>{"Itemized worksheets"}</small>
                  </div>
                </div>
              </div>
            </div>
            <HomeServiceGrid />
          </div>
        </section>

        <section
          aria-labelledby={"samples-heading"}
          className={"section samples"}
          id={"work-samples"}
        >
          <div className={"container"}>
            <div className={"section-heading"} data-reveal={""}>
              <div>
                <div className={"eyebrow light"}>{"Evidence of the work"}</div>
                <h2 id={"samples-heading"}>
                  {"Know what you'll"}
                  <br />
                  {"receive."}
                </h2>
              </div>
              <p>
                {
                  "\n              See the kinds of professional documents that support estimates,\n              quantity reviews and construction schedules.\n            "
                }
              </p>
            </div>
            <HomeSamplesGallery />
            <div className={"sample-foot"}>
              <Link href={"/work-samples"} prefetch={false}>
                {"View the sample library "}
                <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={16} strokeWidth={1.8} /></span>
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby={"process-heading"}
          className={"section process"}
          id={"how-it-works"}
        >
          <div className={"container"}>
            <div className={"process-head"} data-reveal={""}>
              <div>
                <div className={"eyebrow"}>{"How it works"}</div>
                <h2 id={"process-heading"}>{"From drawings to decisions."}</h2>
              </div>
              <p>
                {
                  "\n              A straightforward, project-specific process. Your team approves\n              the proposed scope before work begins.\n            "
                }
              </p>
            </div>
            <ProcessTimeline />
          </div>
        </section>

        <section
          aria-labelledby={"testimonials-heading"}
          className={"section testimonials"}
          id={"testimonials"}
        >
          <div className={"container"}>
            <div className={"section-heading"} data-reveal={""}>
              <div>
                <div className={"eyebrow"}>{"Client feedback"}</div>
                <h2 id={"testimonials-heading"}>{"What our clients say."}</h2>
              </div>
              <p>
                {
                  "\n              Approved comments from construction professionals who have used \n              our services.\n            "
                }
              </p>
            </div>
            <div className={"quotes"}>
              <div className={"quote"} data-reveal={""}>
                <div aria-hidden={"true"} className={"quote-symbol"}>
                  {"“"}
                </div>
                <blockquote>
                  {
                    "\n                They reply promptly to takeoff requests, provide their work by\n                the required deadline and provide detailed quantity takeoffs...\n              "
                  }
                </blockquote>
                <div className={"quote-person"}>
                  <span aria-hidden={"true"} className={"quote-avatar"}>
                    {"M"}
                  </span>
                  <span>
                    <strong>{"Mike"}</strong>
                    <small>{"CECO Concrete Construction"}</small>
                  </span>
                </div>
              </div>
              <div className={"quote"} data-delay={"1"} data-reveal={""}>
                <div aria-hidden={"true"} className={"quote-symbol"}>
                  {"“"}
                </div>
                <blockquote>
                  {
                    "\n                Very good Response Times. Very good Turn Around Time. On\n                Time...Every time.\n              "
                  }
                </blockquote>
                <div className={"quote-person"}>
                  <span aria-hidden={"true"} className={"quote-avatar"}>
                    {"N"}
                  </span>
                  <span>
                    <strong>{"Nick Merrin"}</strong>
                    <small>{"Specialty Commercial Contractors, LLC"}</small>
                  </span>
                </div>
              </div>
            </div>
            <p style={{ margin: "24px 0 0" }}>
              <Link
                className={"hero-text-link"}
                href={"/testimonials"}
                prefetch={false}
              >
                Read all client reviews <span aria-hidden="true" className="site-inline-icon site-action-icon"><ArrowRight size={16} strokeWidth={1.8} /></span>
              </Link>
            </p>
          </div>
        </section>

        <section aria-labelledby={"closing-heading"} className={"closing"}>
          <div className={"container"}>
            <div className={"closing-panel"}>
              <div className={"closing-content"}>
                <h2 id={"closing-heading"}>
                  {"Have a project ready for estimating?"}
                </h2>
                <p>
                  {
                    "\n                Share your project requirements and receive a proposal tailored\n                to the scope of work.\n              "
                  }
                </p>
              </div>
              <Link
                className={"button button-primary"} data-ui-press="button"
                href={"/request-quote"}
                prefetch={false}
              >
                {"Send Project Details\n              "}
                <Send className="arrow-ico" size={18} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
