/* Generated JSX from the accepted HTML design snapshot.
   Semantic content and illustrations are preserved; forms and navigation are React components. */
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ServiceShowcaseCarousel from "@/features/services/components/service-showcase-carousel";
import ImageLoadingPlaceholder from "@/components/ui/image-loading-placeholder";

export default function ServicesContent() {
  return (
    <>
      <main className={"services-page"} id={"top"}>
        <section aria-labelledby={"services-title"} className={"shero"}>
          <div className={"container shero-grid"}>
            <div className={"shero-copy"}>
              <nav aria-label={"Breadcrumb"} className={"design-breadcrumb"}>
                <Link href={"/"} prefetch={false}>
                  {"Home"}
                </Link>
                <span aria-hidden={"true"}>{"/"}</span>
                <span aria-current={"page"}>{"Services"}</span>
              </nav>
              <div className={"shero-marker"}>
                {"US ESTIMATING / SERVICES DIRECTORY"}
              </div>
              <h1 id={"services-title"}>
                {
                  "\n              From the drawing set to a clearer decision.\n            "
                }
              </h1>
              <p>
                {
                  "\n              Estimating, measured takeoffs, schedules and planning\n              support—organized around the information construction teams\n              actually need.\n            "
                }
              </p>
            </div>
            <div className="shero-graphic shero-graphic--image">
              <ImageLoadingPlaceholder />
              <Image
                src="/visuals/services-technical-hero.webp"
                alt="Technical illustration of an office-building cutaway with structural steel, concrete, blueprints, measuring equipment, takeoff documents and a construction schedule"
                width={1586}
                height={992}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 870px) 100vw, (max-width: 1260px) 48vw, 550px"
                quality={80}
                draggable={false}
                className="shero-graphic-image"
              />
            </div>
          </div>
        </section>
        <section
          aria-labelledby="service-options-heading"
          className="services-core"
          id="disciplines"
        >
          <div className="container">
            <div className="sov-intro">
              <div>
                <span className="s-meta">FOUR CORE SERVICES</span>
                <h2 id="service-options-heading">
                  Find the right kind of project support.
                </h2>
              </div>
              <p>
                Explore our core services, compare typical deliverables, and
                open the right service for your project.
              </p>
            </div>
            <ServiceShowcaseCarousel />
          </div>
        </section>
        <section
          aria-labelledby={"cap-title"}
          className={"services-additional"}
        >
          <div className={"container"}>
            <div className={"s-section-head"}>
              <div>
                <span className={"s-meta"}>
                  {"BEYOND THE FOUR CORE SERVICES"}
                </span>
                <h2 id={"cap-title"}>
                  {
                    "\n                Additional capabilities. Same attention to scope.\n              "
                  }
                </h2>
              </div>
              <p>
                {
                  "\n              We also offer specialized consulting and construction support.\n              Availability and the exact scope are confirmed for each enquiry.\n            "
                }
              </p>
            </div>
            <div className={"cap-grid"}>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <rect
                      height={"18"}
                      rx={"2"}
                      width={"16"}
                      x={"4"}
                      y={"3"}
                    ></rect>
                    <path d={"M8 8h8M8 12h8M8 16h3M14 16h2"}></path>
                  </svg>
                </span>
                <h3>{"Budget Estimating"}</h3>
                <p>
                  {
                    "\n                Budget development for early decisions and financing\n                discussions.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path d={"M4 19V5M4 19h16M7 15l4-5 3 2 5-6"}></path>
                    <circle cx={"7"} cy={"15"} r={"1"}></circle>
                    <circle cx={"11"} cy={"10"} r={"1"}></circle>
                    <circle cx={"14"} cy={"12"} r={"1"}></circle>
                  </svg>
                </span>
                <h3>{"Cost Controls"}</h3>
                <p>
                  {
                    "\n                Construction-stage estimating, tracking, documentation and\n                oversight support.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path
                      d={"M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"}
                    ></path>
                  </svg>
                </span>
                <h3>{"Value Engineering"}</h3>
                <p>
                  {
                    "\n                Reviewing scope and alternatives to understand potential cost\n                and delivery implications.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path
                      d={"M5 5h14v16H5zM9 3h6v4H9zM9 11h6M9 15h6M9 19h4"}
                    ></path>
                  </svg>
                </span>
                <h3>{"Construction Management"}</h3>
                <p>
                  {
                    "\n                Project management support, including coordination across phases\n                and teams.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path
                      d={"M4 20h16M6 16 17 5l2 2L8 18l-4 2 2-4zM13 7l4 4"}
                    ></path>
                  </svg>
                </span>
                <h3>{"Construction Designing"}</h3>
                <p>
                  {
                    "\n                Design-stage coordination with attention to cost, schedule and\n                requirements; confirm exact design scope with the team.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path
                      d={"M4 4h10v16H4zM8 9h3M8 13h3M17 4v8l2 2 3-4M17 19h5"}
                    ></path>
                  </svg>
                </span>
                <h3>{"Field Inspections & Document Controls"}</h3>
                <p>
                  {
                    "\n                Field verification and information-management support, where\n                engaged.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <rect
                      height={"13"}
                      rx={"2"}
                      width={"18"}
                      x={"3"}
                      y={"4"}
                    ></rect>
                    <path d={"M8 21h8M12 17v4M8 10l2 2-2 2M12 14h4"}></path>
                  </svg>
                </span>
                <h3>{"Software Consulting"}</h3>
                <p>
                  {
                    "\n                Estimating software and workflow guidance for project teams.\n              "
                  }
                </p>
              </div>
              <div className={"cap-row"}>
                <span aria-hidden={"true"} className={"cap-icon"}>
                  <svg
                    aria-hidden={"true"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeLinecap={"round"}
                    strokeLinejoin={"round"}
                    strokeWidth={"1.65"}
                    viewBox={"0 0 24 24"}
                  >
                    <path
                      d={"M12 3 4 7v6c0 5 3 7 8 9 5-2 8-4 8-9V7l-8-4Z"}
                    ></path>
                    <path d={"m8 13 3 3 5-6"}></path>
                  </svg>
                </span>
                <h3>{"Expert Witness & Cost Validation"}</h3>
                <p>
                  {
                    "\n                Specialist estimating and cost-opinion support, subject to\n                project requirements.\n              "
                  }
                </p>
              </div>
            </div>
          </div>
        </section>
        <section
          aria-labelledby={"trade-teaser-title"}
          className={"trade-teaser"}
          id={"trade-divisions"}
        >
          <div className={"container"}>
            <div className={"trade-teaser-layout"}>
              <div>
                <span className={"s-meta"}>{"TRADE & DIVISION COVERAGE"}</span>
                <h2 id={"trade-teaser-title"}>
                  {
                    "\n                One set of drawings. Many different scopes.\n              "
                  }
                </h2>
                <p>
                  {
                    "\n                From sitework and concrete to mechanical, electrical and the\n                building envelope, explore the construction divisions that can\n                be measured and estimated individually or together.\n              "
                  }
                </p>
                <Link
                  className={"trade-teaser-link"}
                  href={"/trades"}
                  prefetch={false}
                >
                  {"Explore all 20 trade categories\n                "}
                  <span aria-hidden={"true"}></span>
                </Link>
              </div>
              <div
                aria-label={"Examples of construction trade categories"}
                className={"trade-teaser-visual"}
              >
                <div className={"teaser-header"}>
                  {"\n                DIVISION INDEX "}
                  <span>{"20 CATEGORIES"}</span>
                </div>
                <div>
                  <span>{"01"}</span>
                  <strong>{"Concrete & structural work"}</strong>
                  <small>{"Foundations / framing"}</small>
                </div>
                <div>
                  <span>{"02"}</span>
                  <strong>{"Building envelope"}</strong>
                  <small>{"Roofing / waterproofing"}</small>
                </div>
                <div>
                  <span>{"03"}</span>
                  <strong>{"Mechanical & electrical"}</strong>
                  <small>{"Systems / equipment"}</small>
                </div>
                <div>
                  <span>{"04"}</span>
                  <strong>{"Finishes & interiors"}</strong>
                  <small>{"Drywall / doors / flooring"}</small>
                </div>
                <div className={"teaser-footer"}>
                  Browse the complete, searchable directory <span aria-hidden="true" className="site-inline-icon"><ArrowRight size={15} strokeWidth={1.8} /></span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className={"service-close"}>
          <div className={"container service-close-panel"}>
            <div>
              <span className={"s-meta"}>{"NEXT STEP"}</span>
              <h2>{"Have drawings to review?"}</h2>
              <p>
                {
                  "\n              Send the plans or a cloud-sharing link. Our team will review the\n              requested scope before preparing a custom proposal.\n            "
                }
              </p>
            </div>
            <Link
              className={"button button-primary"}
              href={"/request-quote"}
              prefetch={false}
            >
              {"Request a Project Quote\n            "}
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"18"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"1.8"}
                viewBox={"0 0 24 24"}
                width={"18"}
              >
                <path d={"M5 12h14m-6-6 6 6-6 6"}></path>
              </svg>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
