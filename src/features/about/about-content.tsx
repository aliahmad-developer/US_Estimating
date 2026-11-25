/* eslint-disable @next/next/no-img-element -- This technical plan is an SVG and should not be rasterized. */
import Link from "next/link";
import {
  Check,
  CircleCheck,
  FileSpreadsheet,
  FileText,
  Files,
} from "lucide-react";
import ToolBrand from "@/components/ui/tool-brand";

const outputFormats = [
  {
    title: "Excel worksheets",
    description: "Editable estimates with quantities and cost breakdowns",
    label: ".XLSX",
    tone: "excel",
    Icon: FileSpreadsheet,
  },
  {
    title: "PDF reports & markups",
    description: "Review-ready documents and drawing annotations",
    label: ".PDF",
    tone: "pdf",
    Icon: FileText,
  },
  {
    title: "Other agreed formats",
    description: "Schedules, Word files, or project-specific exports",
    label: "CUSTOM",
    tone: "custom",
    Icon: Files,
  },
];

const toolkitTools = [
  { name: "bluebeam", title: "Bluebeam", description: "PDF review & markups" },
  { name: "planswift", title: "PlanSwift", description: "Digital takeoffs" },
  { name: "callidus", title: "Callidus", description: "Flooring takeoffs" },
  {
    name: "rsmeans",
    title: "RSMeans Data",
    description: "Cost reference data · Gordian",
  },
  { name: "autocad", title: "AutoCAD", description: "CAD drawing review" },
  {
    name: "project",
    title: "Microsoft Project",
    description: "Project scheduling",
  },
] as const;
export default function AboutContent() {
  return (
    <>
      <main id={"top"}>
        <section aria-labelledby={"about-title"} className={"intro"}>
          <div className={"container intro-grid"}>
            <div className={"intro-copy"} data-reveal={""}>
              <nav aria-label={"Breadcrumb"} className={"design-breadcrumb"}>
                <Link href={"/"} prefetch={false}>
                  {"Home"}
                </Link>
                <span aria-hidden={"true"}>{"/"}</span>
                <span aria-current={"page"}>{"About"}</span>
              </nav>
              <div className={"eyebrow"}>{"ABOUT US ESTIMATING"}</div>
              <h1 id={"about-title"}>
                {"Behind every bid is "}
                <em>{"the detail."}</em>
              </h1>
              <p className={"intro-lead"}>
                {
                  "\n              US Estimating works with construction professionals to prepare\n              cost estimates, quantity takeoffs, schedules, and planning\n              documents from project information and drawings.\n            "
                }
              </p>
              <div className={"intro-rule"}>
                <span>{"CONSTRUCTION ESTIMATING & CONSULTING"}</span>
              </div>
            </div>
            <div className={"intro-visual"}>
              <div
                aria-label={
                  "Example annotated quantity-takeoff sheet used to explain how drawings become quantities"
                }
                className={"studio-panel"}
                role={"img"}
              >
                <img
                  alt={
                    "Illustrative floor plan with measurable areas and wall quantities"
                  }
                  className={"studio-technical-img"}
                  decoding={"async"}
                  draggable={false}
                  loading="eager"
                  fetchPriority="high"
                  width={900}
                  height={650}
                  src={"/visuals/takeoff-plan.svg"}
                />
                <span className={"studio-photo-label"}>
                  {"A-101 / QUANTITY STUDY"}
                </span>
                <span className={"studio-photo-note"}>
                  {"DRAWING CHECK • AREA • LINEAR • COUNT"}
                </span>
              </div>
            </div>
          </div>
        </section>
        <section aria-labelledby={"work-title"} className={"section work"}>
          <div className={"container work-grid"}>
            <div className={"work-left"} data-reveal={""}>
              <div className={"eyebrow"}>{"OUR ROLE"}</div>
              <h2 id={"work-title"}>
                {
                  "\n              Practical estimating support for people building real projects.\n            "
                }
              </h2>
              <p>
                {
                  "\n              Our specialized estimators and project professionals help teams\n              understand quantities, organize costs and prepare documents for\n              budgeting and bids. Outsourcing this work can support busy\n              construction teams without replacing their own project decisions.\n            "
                }
              </p>
            </div>
            <div className={"work-audiences"} data-reveal={""}>
              <div className={"audience-top"}>
                <span>{"WHO WE WORK WITH"}</span>
                <span aria-hidden={"true"} className={"top-ornament"}>
                  {"// 01"}
                </span>
              </div>
              <div className={"audience-line"}>
                <span className={"audience-no"}>{"01"}</span>
                <strong>{"General contractors & subcontractors"}</strong>
                <span className={"audience-kind"}>{"BIDS & TRADE WORK"}</span>
              </div>
              <div className={"audience-line"}>
                <span className={"audience-no"}>{"02"}</span>
                <strong>{"Builders & construction firms"}</strong>
                <span className={"audience-kind"}>{"PROJECT BUDGETING"}</span>
              </div>
              <div className={"audience-line"}>
                <span className={"audience-no"}>{"03"}</span>
                <strong>{"Architects & engineers"}</strong>
                <span className={"audience-kind"}>{"DESIGN-STAGE COSTS"}</span>
              </div>
              <div className={"audience-line"}>
                <span className={"audience-no"}>{"04"}</span>
                <strong>{"Owners & project teams"}</strong>
                <span className={"audience-kind"}>{"PROJECT DECISIONS"}</span>
              </div>
              <p className={"audience-note"}>
                {
                  "\n              Services span residential, commercial, civil, and other\n              construction work, depending on scope.\n            "
                }
              </p>
            </div>
          </div>
        </section>
        <section
          aria-labelledby={"outputs-title"}
          className={"section outputs"}
        >
          <div className={"container"}>
            <div className={"section-head"} data-reveal={""}>
              <div>
                <div className={"eyebrow"}>{"TOOLS & DELIVERABLES"}</div>
                <h2 id={"outputs-title"}>
                  {"\n                A practical toolkit."}
                  <br />
                  {"Documents you can use.\n              "}
                </h2>
              </div>
              <div className={"toolkit-summary"}>
                <p>
                  {
                    "Editable Excel estimates are our standard output. Depending on scope, we can also prepare tailored breakdowns, PDF reports, marked-up drawings, or other agreed file formats."
                  }
                </p>
                <div
                  aria-label={"Deliverable qualities"}
                  className={"toolkit-summary-points"}
                >
                  <span>
                    <CircleCheck aria-hidden={"true"} />
                    {"Editable"}
                  </span>
                  <span>
                    <CircleCheck aria-hidden={"true"} />
                    {"Review-ready"}
                  </span>
                  <span>
                    <CircleCheck aria-hidden={"true"} />
                    {"Scope-matched"}
                  </span>
                </div>
              </div>
            </div>
            <div className={"output-layout"}>
              <div className={"output-panel"} data-reveal={""}>
                <div className={"output-panel-head"}>
                  <div className={"output-eyebrow"}>
                    {"EXAMPLE OUTPUT FORMATS"}
                  </div>
                  <span className={"output-standard"}>
                    <Check aria-hidden={"true"} />
                    {"Excel included"}
                  </span>
                </div>
                <div className={"output-format-list"}>
                  {outputFormats.map(({ title, description, label, tone, Icon }) => (
                    <div className={"format-row"} key={title}>
                      <span
                        aria-hidden={"true"}
                        className={`format-icon format-icon--${tone}`}
                      >
                        <Icon />
                      </span>
                      <div className={"format-copy"}>
                        <div className={"format-title"}>
                          <strong>{title}</strong>
                          <span>{label}</span>
                        </div>
                        <small>{description}</small>
                      </div>
                    </div>
                  ))}
                </div>
                <div className={"deliverable-checks"}>
                  <span>
                    <Check aria-hidden={"true"} />
                    {"Clear quantity detail"}
                  </span>
                  <span>
                    <Check aria-hidden={"true"} />
                    {"Project-specific structure"}
                  </span>
                  <span>
                    <Check aria-hidden={"true"} />
                    {"Agreed before work starts"}
                  </span>
                </div>
              </div>
              <div className={"tools-panel"} data-delay={"1"} data-reveal={""}>
                <div className={"tools-panel-head"}>
                  <div className={"output-eyebrow"}>{"TOOLS WE WORK WITH"}</div>
                  <span>{"06 SOFTWARE TOOLS"}</span>
                </div>
                <div className={"tools-grid tools-grid--brands"}>
                  {toolkitTools.map((tool) => (
                    <ToolBrand key={tool.name} {...tool} />
                  ))}
                </div>
                <p className={"toolkit-note"}>
                  {
                    "We choose software to suit the task—from measuring drawings and checking markups to researching costs and building schedules. Final file types are agreed before work begins."
                  }
                </p>
                <p className={"tool-legal"}>
                  {
                    "Software names are listed for product identification only. Trademarks belong to their respective owners."
                  }
                </p>
                <ol
                  aria-label={"Typical estimating workflow"}
                  className={"toolkit-flow"}
                >
                  <li>
                    <b>{"01"}</b>
                    <span>{"Review drawings"}</span>
                  </li>
                  <li>
                    <b>{"02"}</b>
                    <span>{"Measure & price"}</span>
                  </li>
                  <li>
                    <b>{"03"}</b>
                    <span>{"Deliver documents"}</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </section>
        <section aria-labelledby={"next-title"} className={"next"}>
          <div className={"container"}>
            <div className={"next-panel"} data-reveal={""}>
              <div>
                <div className={"eyebrow"}>{"SEE THE WORK FOR YOURSELF"}</div>
                <h2 id={"next-title"}>
                  {
                    "\n                The clearest introduction is a sample of the work.\n              "
                  }
                </h2>
                <p>
                  {
                    "\n                Explore example estimates and takeoffs before deciding what your\n                project needs.\n              "
                  }
                </p>
              </div>
              <Link
                className={"button button-primary"}
                href={"/work-samples"}
                prefetch={false}
              >
                {"View Work Samples\n              "}
                <svg
                  aria-hidden={"true"}
                  className={"arrow-ico"}
                  fill={"none"}
                  stroke={"currentColor"}
                  strokeWidth={"2"}
                  viewBox={"0 0 24 24"}
                >
                  <path d={"M4 12h16m-7-7 7 7-7 7"}></path>
                </svg>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
