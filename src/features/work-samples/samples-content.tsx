/* Generated JSX from the accepted HTML design snapshot.
   Semantic content and illustrations are preserved; forms and navigation are React components. */
import Link from "next/link";
import { Send } from "lucide-react";
export default function SamplesContent() {
  return (
    <>
      <main className="ws6-samples">
        <section className={"page-intro"} aria-labelledby={"pageTitle"}>
          <div className={"container"}>
            <div className={"breadcrumbs"}>
              <Link href={"/"} prefetch={false}>
                {"Home"}
              </Link>
              <span aria-hidden={"true"}>{"/"}</span>
              <strong>{"Work Samples"}</strong>
            </div>
            <div className={"intro-grid"}>
              <div>
                <span className={"eyebrow"}>{"Work Samples"}</span>
                <h1 id={"pageTitle"}>{"See the work behind the numbers."}</h1>
                <div className="sample-v5-hero-action">
                  <a href="#sampleBrowser">
                    Explore the worksheets <span aria-hidden="true">↓</span>
                  </a>
                </div>
                <p>
                  {
                    "\n                Browse examples of the Excel-style estimates and takeoffs we\n                prepare for construction projects. Select a sample, switch\n                worksheets, and inspect the details.\n              "
                  }
                </p>
              </div>
              <div className={"work-hero-art"} aria-hidden={"true"}>
                <div className={"work-art-back"}></div>
                <div className={"work-art-sheet"}>
                  <div className={"work-art-toolbar"}>
                    <span></span>
                    <span></span>
                    <span></span>
                    <b>{"COST WORKSHEET"}</b>
                  </div>
                  <div className={"work-art-grid"}>
                    <div>{"ITEM"}</div>
                    <div>{"QTY"}</div>
                    <div>{"COST"}</div>
                    <div>{"Concrete"}</div>
                    <div>{"35.5"}</div>
                    <div>{"—"}</div>
                    <div>{"Finishes"}</div>
                    <div>{"240"}</div>
                    <div>{"—"}</div>
                    <div>{"MEP"}</div>
                    <div>{"112"}</div>
                    <div>{"—"}</div>
                    <div>{"Labor"}</div>
                    <div>{"68"}</div>
                    <div>{"—"}</div>
                  </div>
                  <div className={"work-art-tabs"}>
                    <span>{"ESTIMATE"}</span>
                    <span>{"TAKEOFF"}</span>
                  </div>
                </div>
                <div className={"work-art-note"}>
                  {
                    "\n                READ-ONLY WORKBOOK PREVIEW\n              "
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
        <section
          className={"work-area"}
          id="sampleBrowser"
          aria-label={"Work sample browser"}
        >
          <div className={"container"}>
            <div className={"workspace-caption"}>
              <strong>{"Choose a workbook to inspect"}</strong>
              <span className={"notice"}>{"Read-only example data"}</span>
            </div>
            <div className={"workspace"}>
              <aside className={"left-panel"} aria-label={"Select a sample"}>
                <div className={"panel-heading"}>
                  <strong>{"Choose a sample"}</strong>
                  <small id={"sampleCount"}>
                    {"Browse available examples"}
                  </small>
                </div>
                <div className={"categories"} aria-label={"Sample group"}>
                  <button
                    className={"category active"}
                    type={"button"}
                    data-category={"general"}
                    aria-pressed={"true"}
                  >
                    {"\n                  General"}
                  </button>
                  <button
                    className={"category"}
                    type={"button"}
                    data-category={"division"}
                    aria-pressed={"false"}
                  >
                    {"\n                  Divisions\n                "}
                  </button>
                </div>
                <div className={"sample-search"}>
                  <svg
                    width={"14"}
                    height={"14"}
                    viewBox={"0 0 24 24"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"2"}
                    aria-hidden={"true"}
                  >
                    <circle cx={"11"} cy={"11"} r={"7"}></circle>
                    <path d={"m16 16 5 5"}></path>
                  </svg>
                  <label className={"only-sr"} htmlFor={"sampleSearch"}>
                    {"Find a sample"}
                  </label>
                  <input
                    id={"sampleSearch"}
                    type={"search"}
                    autoComplete={"off"}
                    placeholder={"Search worksheets"}
                  />
                </div>
                <div
                  className={"sample-list"}
                  id={"sampleList"}
                  aria-label={"Samples"}
                ></div>
              </aside>
              <div
                className={"viewer"}
                id="sampleViewer"
                aria-label={"Selected worksheet preview"}
              >
                <div className={"viewer-detail"}>
                  <div className={"view-title"}>
                    <small id={"sampleEyebrow"}>{"General estimate"}</small>
                    <h2 id={"sampleTitle"}>{"Complete Project Estimate"}</h2>
                    <p id={"sampleDescription"}>
                      {
                        "\n                    Sample estimate with materials, labor and equipment\n                    breakdowns.\n                  "
                      }
                    </p>
                  </div>
                  <span className={"sample-badge"}>{"READ-ONLY PREVIEW"}</span>
                </div>
                <div id={"inlineViewer"}></div>
                <div className={"viewer-guidance"}>
                  <span>
                    {
                      "Scroll to inspect the sheet. Use tabs to change worksheets;\n                  expand for a larger view."
                    }
                  </span>
                  <span aria-label={"Viewer is read-only"}>
                    {"Read-only sample"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className={"closing"}>
          <div className={"container closing-inner"}>
            <div>
              <h2>{"Need an estimate for your project?"}</h2>
              <p>
                {
                  "\n              Share your project requirements and receive a custom proposal for\n              estimating or takeoff services.\n            "
                }
              </p>
            </div>
            <Link
              className={"button primary"}
              href={"/request-quote"}
              prefetch={false}
            >
              {"Request a Quote "}
              <Send size={18} strokeWidth={1.8} aria-hidden="true" className="inline-block shrink-0 align-middle" />
            </Link>
          </div>
        </section>
      </main>
      <dialog
        className={"viewer-dialog"}
        id={"viewerDialog"}
        aria-label={"Expanded spreadsheet viewer"}
      >
        <div className={"dialog-layout"}>
          <div className={"dialog-top"}>
            <div>
              <h2 id={"dialogTitle"}>{"Worksheet preview"}</h2>
              <p>{"Read-only · Illustrative data"}</p>
            </div>
            <button
              type={"button"}
              className={"close-dialog"}
              id={"closeExpanded"}
              aria-label={"Close expanded worksheet"}
            >
              {"\n            ✕ "}
              <span>{"Close"}</span>
            </button>
          </div>
          <div className={"dialog-main"} id={"dialogViewer"}></div>
        </div>
      </dialog>
      <dialog
        className={"route-dialog"}
        id={"routeDialog"}
        aria-labelledby={"routeTitle"}
      >
        <span className={"eyebrow"}>{"Page coming in next phase"}</span>
        <h2 id={"routeTitle"}>{"This route is not in this design package."}</h2>
        <p>
          {
            "\n        The Work Samples viewer is the active prototype. Additional pages will\n        be added using the same V6 design system.\n      "
          }
        </p>
        <code id={"routeCode"}>{"/services"}</code>
        <button type={"button"} id={"closeRoute"}>
          {"Close"}
        </button>
      </dialog>
      <div aria-live={"polite"} className={"only-sr"} id={"announce"}></div>
    </>
  );
}
