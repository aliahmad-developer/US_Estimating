"use client";

import {
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  Maximize2,
  Minus,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

/**
 * Self-contained, route-scoped sample viewer.
 * All quantities and rates are illustrative, NOT customer deliverables or quotations.
 * The previous samples-content.tsx is deliberately left untouched for safe rollback.
 */
type SampleGroup = "general" | "division";
type LineItem = readonly [
  item: string,
  unit: string,
  quantity: number,
  unitRate: number,
];
type Sample = {
  id: string;
  title: string;
  group: SampleGroup;
  description: string;
  rows: readonly LineItem[];
};
type Sheet = "estimate" | "takeoff" | "summary";

const examples: readonly Sample[] = [
  {
    id: "whole-project",
    title: "Complete Project Estimate",
    group: "general",
    description:
      "Materials, labor, equipment, and typical bid item breakdowns.",
    rows: [
      ["Cast-in-place concrete", "CY", 135, 165],
      ["Structural framing", "TON", 22, 3260],
      ["Interior partitions", "SF", 10400, 12.8],
      ["Roofing membrane", "SF", 8250, 6.95],
      ["HVAC ductwork", "LF", 725, 38],
      ["Electrical fixtures", "EA", 118, 225],
      ["Plumbing fixtures", "EA", 28, 680],
      ["General installation labor", "HR", 840, 51],
    ],
  },
  {
    id: "quantity-takeoff",
    title: "Quantity & Material Takeoff",
    group: "general",
    description: "Measured items and quantities prepared for scope review.",
    rows: [
      ["Concrete footings", "CY", 35.5, 165],
      ["Slab-on-grade concrete", "CY", 92, 158],
      ["Reinforcing steel", "LB", 16800, 1.42],
      ["Wall sheathing", "SF", 9450, 2.95],
      ["Supply ductwork", "LF", 485, 38],
      ["Wall paint", "SF", 24000, 1.45],
    ],
  },
  {
    id: "concrete",
    title: "Concrete",
    group: "division",
    description: "Footings, slabs, reinforcing steel, and formwork quantities.",
    rows: [
      ["Spread footings", "CY", 35.5, 165],
      ["Slab on grade", "CY", 92, 158],
      ["Grade beams", "CY", 24, 184],
      ["Reinforcing steel", "LB", 16800, 1.42],
      ["Formwork", "SF", 4650, 7.8],
    ],
  },
  {
    id: "demolition",
    title: "Demolition",
    group: "division",
    description: "Selective removals, measured quantities, and disposal items.",
    rows: [
      ["Interior partitions", "SF", 4200, 3.75],
      ["Suspended ceilings", "SF", 3800, 2.15],
      ["Existing flooring", "SF", 3100, 2.65],
      ["Concrete removal", "CY", 45, 105],
      ["Disposal containers", "EA", 9, 440],
    ],
  },
  {
    id: "mep",
    title: "Mechanical, Electrical & Plumbing",
    group: "division",
    description: "Representative HVAC, electrical, and plumbing scope items.",
    rows: [
      ["Supply ductwork", "LF", 485, 38],
      ["Air diffusers", "EA", 28, 190],
      ["LED fixtures", "EA", 96, 215],
      ["Domestic piping", "LF", 390, 23],
      ["Plumbing fixtures", "EA", 19, 680],
    ],
  },
  {
    id: "metal-framing",
    title: "Metal Framing",
    group: "division",
    description: "Studs, tracks, headers, and installation measurements.",
    rows: [
      ["Metal studs", "EA", 620, 13.2],
      ["Top/bottom track", "LF", 1980, 3.15],
      ["Door headers", "EA", 24, 72],
      ["Framing clips", "EA", 250, 5.5],
      ["Installation labor", "HR", 310, 48],
    ],
  },
  {
    id: "roofing",
    title: "Roofing",
    group: "division",
    description: "Roof membrane, insulation, flashing, and drainage.",
    rows: [
      ["Roof membrane", "SF", 12600, 4.65],
      ["Rigid insulation", "SF", 12600, 3.2],
      ["Metal flashing", "LF", 820, 15.5],
      ["Roof drains", "EA", 12, 390],
      ["Roof access hatch", "EA", 2, 1850],
    ],
  },
  {
    id: "wood",
    title: "Wood Framing",
    group: "division",
    description: "Timber framing and sheathing takeoffs.",
    rows: [
      ["2×6 studs", "EA", 840, 8.6],
      ["Floor joists", "EA", 215, 35],
      ["Roof rafters", "EA", 148, 52],
      ["Wall sheathing", "SF", 9450, 2.95],
      ["Connectors", "EA", 460, 7.8],
    ],
  },
  {
    id: "millwork",
    title: "Millwork",
    group: "division",
    description: "Cabinetry, countertops, trim, and joinery schedules.",
    rows: [
      ["Base cabinets", "LF", 168, 185],
      ["Wall cabinets", "LF", 135, 165],
      ["Countertop", "SF", 260, 92],
      ["Wood trim", "LF", 890, 9.8],
      ["Reception desk", "EA", 1, 8800],
    ],
  },
  {
    id: "masonry",
    title: "Masonry",
    group: "division",
    description: "Masonry wall areas, grout, and reinforcement.",
    rows: [
      ["8 in CMU", "SF", 7100, 12.2],
      ["Grouted cells", "CY", 42, 205],
      ["Reinforcing steel", "LB", 3600, 1.55],
      ["Bond beam", "LF", 680, 16.8],
      ["Masonry labor", "HR", 450, 52],
    ],
  },
  {
    id: "finishes",
    title: "Finishes & Drywall",
    group: "division",
    description: "Drywall, painting, flooring, and ceiling quantities.",
    rows: [
      ["Gypsum board", "SF", 18600, 2.85],
      ["Joint finishing", "SF", 18600, 1.15],
      ["Interior painting", "SF", 24000, 1.45],
      ["Vinyl flooring", "SF", 7200, 5.6],
      ["Acoustical ceilings", "SF", 5800, 6.4],
    ],
  },
  {
    id: "sitework",
    title: "Sitework",
    group: "division",
    description: "Earthwork, aggregates, paving, and site utilities.",
    rows: [
      ["Excavation", "CY", 850, 22],
      ["Compacted aggregate", "TON", 390, 38],
      ["Asphalt paving", "SY", 1250, 56],
      ["Storm drainage", "LF", 480, 92],
      ["Curb and gutter", "LF", 760, 34],
    ],
  },
] as const;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const quantity = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const sheets: readonly { key: Sheet; label: string }[] = [
  { key: "estimate", label: "Cost estimate" },
  { key: "takeoff", label: "Quantity takeoff" },
  { key: "summary", label: "Summary" },
];
const zoomValues = [0.85, 1, 1.15] as const;

function SheetTable({
  sample,
  sheet,
  zoom,
}: {
  sample: Sample;
  sheet: Sheet;
  zoom: number;
}) {
  const total = sample.rows.reduce(
    (sum, [, , count, rate]) => sum + count * rate,
    0,
  );

  return (
    <div
      className="ws-grid-scroll"
      tabIndex={0}
      aria-label={`${sample.title}: ${sheets.find((entry) => entry.key === sheet)?.label} worksheet, scroll to inspect`}
    >
      <table
        className="ws-sheet"
        aria-label={`${sample.title} — ${sheets.find((entry) => entry.key === sheet)?.label}`}
        style={{ fontSize: `${12 * zoom}px` }}
      >
        <thead>
          <tr className="ws-column-letters" aria-hidden="true">
            <th>#</th>
            <th>A</th>
            <th>B</th>
            <th>C</th>
            <th>D</th>
            <th>E</th>
          </tr>
          {sheet === "estimate" ? (
            <tr>
              <th scope="col">#</th>
              <th scope="col">Description</th>
              <th scope="col">Unit</th>
              <th scope="col">Quantity</th>
              <th scope="col">Unit rate</th>
              <th scope="col">Amount</th>
            </tr>
          ) : sheet === "takeoff" ? (
            <tr>
              <th scope="col">#</th>
              <th scope="col">Measured item</th>
              <th scope="col">Basis</th>
              <th scope="col">Unit</th>
              <th scope="col">Quantity</th>
              <th scope="col">Reference</th>
            </tr>
          ) : (
            <tr>
              <th scope="col">#</th>
              <th scope="col">Summary item</th>
              <th scope="col">Value</th>
              <th scope="col">Status</th>
              <th scope="col">Type</th>
              <th scope="col">Source</th>
            </tr>
          )}
        </thead>
        <tbody>
          {sheet === "summary" ? (
            <>
              <tr>
                <th scope="row">1</th>
                <td>Selected sample</td>
                <td>{sample.title}</td>
                <td>Example</td>
                <td>Worksheet</td>
                <td>General</td>
              </tr>
              <tr>
                <th scope="row">2</th>
                <td>Line items</td>
                <td>{sample.rows.length}</td>
                <td>Reviewed</td>
                <td>Count</td>
                <td>Sample</td>
              </tr>
              <tr>
                <th scope="row">3</th>
                <td>Currency</td>
                <td>USD</td>
                <td>Illustrative</td>
                <td>Money</td>
                <td>Sample</td>
              </tr>
              <tr className="ws-total-row">
                <th scope="row">4</th>
                <td>Example subtotal</td>
                <td>{currency.format(total)}</td>
                <td>Not a quote</td>
                <td>Total</td>
                <td>Sample</td>
              </tr>
            </>
          ) : (
            sample.rows.map(([item, unit, count, rate], index) => (
              <tr key={`${sample.id}-${item}`}>
                <th scope="row">{index + 1}</th>
                <td>{item}</td>
                {sheet === "estimate" ? (
                  <>
                    <td>{unit}</td>
                    <td className="ws-number">{quantity.format(count)}</td>
                    <td className="ws-number">{currency.format(rate)}</td>
                    <td className="ws-number">
                      {currency.format(count * rate)}
                    </td>
                  </>
                ) : (
                  <>
                    <td>Measured scope</td>
                    <td>{unit}</td>
                    <td className="ws-number">{quantity.format(count)}</td>
                    <td>Drawing / schedule</td>
                  </>
                )}
              </tr>
            ))
          )}
          {sheet === "estimate" && (
            <tr className="ws-total-row">
              <th scope="row">{sample.rows.length + 1}</th>
              <td colSpan={4}>Illustrative subtotal</td>
              <td className="ws-number">{currency.format(total)}</td>
            </tr>
          )}
          {sheet === "takeoff" && (
            <tr className="ws-note-row">
              <th scope="row">{sample.rows.length + 1}</th>
              <td colSpan={5}>
                Quantities are illustrative examples, not measured client
                project data.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function TabStrip({
  active,
  onChange,
  idPrefix,
}: {
  active: Sheet;
  onChange: (sheet: Sheet) => void;
  idPrefix: string;
}) {
  function onTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    )
      return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? sheets.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + sheets.length) %
            sheets.length;
    const nextSheet = sheets[next];
    if (!nextSheet) return;
    onChange(nextSheet.key);
    const buttons =
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        "[role='tab']",
      );
    buttons?.[next]?.focus();
  }
  return (
    <div className="ws-sheet-tabs" role="tablist" aria-label="Worksheet tabs">
      {sheets.map(({ key, label }, index) => (
        <button
          data-ui-press="button"
          key={key}
          type="button"
          role="tab"
          id={`${idPrefix}-${key}-tab`}
          aria-controls={`${idPrefix}-panel`}
          aria-selected={active === key}
          tabIndex={active === key ? 0 : -1}
          onClick={() => onChange(key)}
          onKeyDown={(event) => onTabKeyDown(event, index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Native modal dialogs make the background inert, but do not reliably stop
// document scrolling on all browsers. Preserve the existing inline styles.
function lockPageScroll() {
  const { documentElement: root, body } = document;
  const x = window.scrollX;
  const y = window.scrollY;
  const gap = Math.max(0, window.innerWidth - root.clientWidth);
  const paddingRight = window.getComputedStyle(body).paddingRight;
  const previous = {
    rootOverflow: root.style.overflow,
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    width: body.style.width,
    boxSizing: body.style.boxSizing,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
  };
  root.style.overflow = "hidden";
  Object.assign(body.style, {
    position: "fixed",
    top: `-${y}px`,
    left: `-${x}px`,
    width: "100%",
    boxSizing: "border-box",
    overflow: "hidden",
    paddingRight: `calc(${paddingRight} + ${gap}px)`,
  });
  return () => {
    const { rootOverflow, ...bodyStyles } = previous;
    root.style.overflow = rootOverflow;
    Object.assign(body.style, bodyStyles);
    window.scrollTo({ left: x, top: y, behavior: "instant" });
  };
}

export default function WorkSamplesViewer() {
  const [group, setGroup] = useState<SampleGroup>("general");
  const [query, setQuery] = useState("");
  const [sampleId, setSampleId] = useState(examples[0].id);
  const [sheet, setSheet] = useState<Sheet>("estimate");
  const [zoomIndex, setZoomIndex] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const libraryToggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const unlockScrollRef = useRef<(() => void) | null>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const current =
    examples.find((sample) => sample.id === sampleId) ?? examples[0]!;
  const visibleSamples = useMemo(
    () =>
      examples.filter(
        (sample) =>
          sample.group === group &&
          `${sample.title} ${sample.description}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [group, query],
  );
  const zoom = zoomValues[zoomIndex] ?? 1;

  useEffect(
    () => () => {
      unlockScrollRef.current?.();
      unlockScrollRef.current = null;
    },
    [],
  );

  // Some embedded browsers expose <dialog> but do not dispatch its native
  // cancel event. Keep Escape deterministic without bypassing onClose cleanup.
  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dialogRef.current?.close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isExpanded]);

  function selectSample(id: string) {
    setSampleId(id);
    setSheet("estimate");
    // Only collapse on the narrow layout. On desktop the library remains available.
    if (libraryToggleRef.current?.getClientRects().length) {
      setLibraryOpen(false);
      libraryToggleRef.current.focus({ preventScroll: true });
    }
  }

  function openDialog() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    unlockScrollRef.current = lockPageScroll();
    setIsExpanded(true);
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  // Handles the close button, Escape and any native dialog dismissal.
  function handleDialogClose() {
    unlockScrollRef.current?.();
    unlockScrollRef.current = null;
    setIsExpanded(false);
    openButtonRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <section
        className="ws-work-area"
        id="sample-viewer"
        aria-labelledby="ws-viewer-title"
      >
        <div className="ws-wrap">
          <div className="ws-workspace-heading">
            <div>
              <p className="ws-eyebrow">WORKBOOK PREVIEW</p>
              <h2 id="ws-viewer-title">Explore sample worksheets</h2>
            </div>
          </div>

          <div className="ws-workspace">
            <aside
              className="ws-library"
              aria-label="Sample library"
              data-library-open={libraryOpen}
            >
              <button
                type="button"
                ref={libraryToggleRef}
                className="ws-library-toggle"
                data-ui-press="button"
                aria-expanded={libraryOpen}
                aria-controls="ws-library-controls"
                onClick={() => setLibraryOpen((open) => !open)}
              >
                <FileSpreadsheet
                  size={22}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>
                  <small>Choose a work sample</small>
                  <strong>{current.title}</strong>
                </span>
                <ChevronDown size={20} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <div className="ws-library-controls" id="ws-library-controls">
                <div className="ws-library-heading">
                  <h3>Select a sample</h3>
                  <p>Browse available examples</p>
                </div>
                <div
                  className="ws-category-filters"
                  aria-label="Sample categories"
                >
                  <button
                    data-ui-press="button"
                    type="button"
                    aria-pressed={group === "general"}
                    onClick={() => setGroup("general")}
                  >
                    General
                  </button>
                  <button
                    data-ui-press="button"
                    type="button"
                    aria-pressed={group === "division"}
                    onClick={() => setGroup("division")}
                  >
                    Divisions
                  </button>
                </div>
                <div className="ws-search">
                  <Search size={17} aria-hidden="true" />
                  <label className="ws-sr-only" htmlFor="ws-search-input">
                    Find a sample
                  </label>
                  <input
                    id="ws-search-input"
                    type="search"
                    placeholder="Find a sample"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div className="ws-list-meta" aria-live="polite">
                  {visibleSamples.length}{" "}
                  {visibleSamples.length === 1 ? "sample" : "samples"} available
                </div>
                <div
                  className="ws-library-list"
                  aria-label="Available work samples"
                >
                  {visibleSamples.length === 0 && (
                    <p className="ws-empty">
                      No matching examples. Try another search.
                    </p>
                  )}
                  {visibleSamples.map((sample) => (
                    <button
                      data-ui-press="button"
                      className="ws-library-item"
                      key={sample.id}
                      aria-pressed={sample.id === sampleId}
                      type="button"
                      onClick={() => selectSample(sample.id)}
                    >
                      <span className="ws-library-item-icon">
                        <FileSpreadsheet size={19} aria-hidden="true" />
                      </span>
                      <span>
                        <strong>{sample.title}</strong>
                        <small>{sample.description}</small>
                      </span>
                      <ChevronRight
                        size={15}
                        className="ws-library-arrow"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <section className="ws-viewer" aria-label="Selected worksheet">
              <div className="ws-viewer-heading">
                <div>
                  <p className="ws-viewer-kicker">
                    {current.group === "general"
                      ? "GENERAL ESTIMATE"
                      : "CONSTRUCTION DIVISION"}
                  </p>
                  <h3>{current.title}</h3>
                  <p>{current.description}</p>
                </div>
                <span className="ws-read-only">READ-ONLY PREVIEW</span>
              </div>
              <div className="ws-viewer-toolbar">
                <div className="ws-file-label">
                  <span className="ws-file-icon">
                    <FileSpreadsheet
                      size={19}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <strong>{current.id}.xlsx</strong>
                    <small>Example workbook · not a client file</small>
                  </div>
                </div>
                <div className="ws-actions">
                  <button
                    data-ui-press="button"
                    type="button"
                    title="Zoom out"
                    aria-label="Zoom out"
                    disabled={zoomIndex === 0}
                    onClick={() =>
                      setZoomIndex((value) => Math.max(0, value - 1))
                    }
                  >
                    <Minus size={19} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <span className="ws-zoom-label">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    data-ui-press="button"
                    type="button"
                    title="Zoom in"
                    aria-label="Zoom in"
                    disabled={zoomIndex === zoomValues.length - 1}
                    onClick={() =>
                      setZoomIndex((value) =>
                        Math.min(zoomValues.length - 1, value + 1),
                      )
                    }
                  >
                    <Plus size={19} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button
                    data-ui-press="button"
                    ref={openButtonRef}
                    className="ws-fullscreen-button"
                    type="button"
                    onClick={openDialog}
                    aria-label="Expand worksheet"
                    title="Expand worksheet"
                  >
                    <Maximize2 size={19} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div
                className="ws-content-panel"
                role="tabpanel"
                id="ws-inline-panel"
                aria-labelledby={`ws-inline-${sheet}-tab`}
              >
                <SheetTable sample={current} sheet={sheet} zoom={zoom} />
              </div>
              <TabStrip
                active={sheet}
                onChange={setSheet}
                idPrefix="ws-inline"
              />
              <div className="ws-viewer-footnote">
                <span>Horizontal and vertical scrolling supported</span>
                <span>Illustrative data only</span>
              </div>
            </section>
          </div>
          <p className="ws-disclaimer">
            These worksheets are demonstrations of layout and scope only.
            Quantities and rates are illustrative, not actual customer records,
            bids, or pricing proposals. Division examples include concrete,
            demolition, MEP, metal and wood framing, roofing, millwork, masonry,
            finishes and sitework.
          </p>
        </div>
      </section>

      <dialog
        className="ws-dialog"
        ref={dialogRef}
        aria-labelledby="ws-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="ws-dialog-layout">
          <div className="ws-dialog-header">
            <div>
              <h2 id="ws-dialog-title">{current.title}</h2>
              <p>Expanded read-only worksheet</p>
            </div>
            <button
              data-ui-press="button"
              type="button"
              onClick={closeDialog}
              aria-label="Close expanded worksheet"
              title="Close expanded worksheet"
            >
              <X size={21} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          {isExpanded && (
            <div className="ws-dialog-viewer">
              <div
                className="ws-content-panel"
                role="tabpanel"
                id="ws-expanded-panel"
                aria-labelledby={`ws-expanded-${sheet}-tab`}
              >
                <SheetTable sample={current} sheet={sheet} zoom={zoom} />
              </div>
              <TabStrip
                active={sheet}
                onChange={setSheet}
                idPrefix="ws-expanded"
              />
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
