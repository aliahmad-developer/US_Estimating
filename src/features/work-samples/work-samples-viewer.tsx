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
import { useEffect, useMemo, useRef, useState } from "react";

import {
  samples,
  filterSamples,
  type CellStyle,
  type PreviewSheet,
  type WorkbookPreview,
} from "./sample-catalog";

const categories = [
  "All samples",
  ...new Set(samples.map((sample) => sample.category)),
];
const zoomValues = [0.85, 1, 1.15] as const;
const initialSample = samples[0]!;

function sourceStyle(style?: CellStyle) {
  return style
    ? { color: style.color, backgroundColor: style.background ?? "#FFFFFF" }
    : undefined;
}

function CellText({ value, style }: { value: string; style?: CellStyle }) {
  return style?.runs ? (
    <>
      {style.runs.map((run, index) => (
        <span key={index} style={{ color: run.color }}>
          {run.text}
        </span>
      ))}
    </>
  ) : (
    <>{value}</>
  );
}

function ViewSwitch({
  summary,
  onChange,
}: {
  summary: boolean;
  onChange: (summary: boolean) => void;
}) {
  return (
    <div className="ws-view-switch" role="group" aria-label="Worksheet view">
      <button
        type="button"
        aria-pressed={!summary}
        onClick={() => onChange(false)}
      >
        Details
      </button>
      <button
        type="button"
        aria-pressed={summary}
        onClick={() => onChange(true)}
      >
        Summary
      </button>
    </div>
  );
}

function SheetTable({ sheet, zoom }: { sheet: PreviewSheet; zoom: number }) {
  const header = sheet.header ? sheet.rows[0] : undefined;
  const rows = header ? sheet.rows.slice(1) : sheet.rows;
  const widths = sheet.columns.map((_, index) => {
    const values = sheet.rows.map((row) => row.cells[index] ?? "");
    const longest = Math.max(...values.map((value) => value.length));
    return longest > 42 ? 290 : longest > 22 ? 190 : longest > 12 ? 136 : 92;
  });
  return (
    <div
      className="ws-grid-scroll"
      tabIndex={0}
      aria-label={`${sheet.label}, scroll to inspect the worksheet excerpt`}
    >
      <table
        className="ws-sheet ws-real-sheet"
        style={{
          fontSize: `${13 * zoom}px`,
          width: 48 + widths.reduce((sum, width) => sum + width * zoom, 0),
        }}
      >
        <caption className="ws-sr-only">
          {sheet.label}: selected source worksheet rows
        </caption>
        <colgroup>
          <col style={{ width: 48 }} />
          {widths.map((width, index) => (
            <col key={sheet.columns[index]} style={{ width: width * zoom }} />
          ))}
        </colgroup>
        <thead>
          <tr className="ws-column-letters">
            <th scope="col">Row</th>
            {sheet.columns.map((column) => (
              <th scope="col" key={column}>
                {column}
              </th>
            ))}
          </tr>
          {header && (
            <tr>
              <th scope="row">{header.number}</th>
              {header.cells.map((cell, index) => (
                <th
                  scope="col"
                  key={sheet.columns[index]}
                  style={sourceStyle(header.styles?.[index])}
                >
                  <CellText value={cell} style={header.styles?.[index]} />
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {rows.map((row) => {
            const populated = row.cells.filter(Boolean);
            const section =
              populated.length === 1 &&
              /[A-Za-z]/.test(populated[0] ?? "") &&
              !/^[-+]?\d/.test(populated[0] ?? "");
            return (
              <tr
                key={row.number}
                className={section ? "ws-source-section" : undefined}
              >
                <th scope="row">{row.number}</th>
                {row.cells.map((cell, index) => (
                  <td
                    key={sheet.columns[index]}
                    className={
                      /^-?[$]?[\d,.]+%?$/.test(cell) ? "ws-number" : undefined
                    }
                    style={sourceStyle(row.styles?.[index])}
                  >
                    <CellText value={cell} style={row.styles?.[index]} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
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
  const [category, setCategory] = useState("All samples");
  const [query, setQuery] = useState("");
  const [sampleId, setSampleId] = useState(initialSample.id);
  const [preview, setPreview] = useState<WorkbookPreview | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [zoomIndex, setZoomIndex] = useState(1);
  const [summaryView, setSummaryView] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const libraryToggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const unlockScrollRef = useRef<(() => void) | null>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const current =
    samples.find((sample) => sample.id === sampleId) ?? initialSample;
  const visibleSamples = useMemo(
    () => filterSamples(category, query),
    [category, query],
  );
  const activePreview = preview?.id === current.id ? preview : null;
  const showSummary = summaryView && current.hasSummary;
  const selectedSheet = showSummary
    ? activePreview?.summary
    : activePreview?.sheets[0];
  const failed = failedId === current.id && !activePreview;
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/work-sample-previews/${sampleId}.json`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Preview unavailable");
        return response.json() as Promise<WorkbookPreview>;
      })
      .then((data) => {
        if (
          data.id !== sampleId ||
          data.sheets.length !== 1 ||
          Boolean(data.summary) !==
            Boolean(
              samples.find((sample) => sample.id === sampleId)?.hasSummary,
            )
        )
          throw new Error("Invalid preview");
        if (!controller.signal.aborted) setPreview(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailedId(sampleId);
      });
    return () => controller.abort();
  }, [sampleId, retry]);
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
    const next = samples.find((sample) => sample.id === id);
    if (!next) return;
    if (id === sampleId && failed) setRetry((value) => value + 1);
    if (id !== sampleId) setSummaryView(false);
    setSampleId(id);
    setFailedId(null);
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
              <h2 id="ws-viewer-title">Explore work samples</h2>
              <p className="ws-intro-note">
                Choose a project or trade to see a representative excerpt.
              </p>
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
                  <p>{samples.length} samples by project or trade</p>
                </div>
                <div className="ws-category-select">
                  <label htmlFor="ws-category">Project or trade</label>
                  <select
                    id="ws-category"
                    value={category}
                    onChange={(event) => {
                      const nextCategory = event.target.value;
                      setCategory(nextCategory);
                      const matches = filterSamples(nextCategory, query);
                      if (
                        matches.length &&
                        !matches.some((item) => item.id === sampleId)
                      ) {
                        setSummaryView(false);
                        setSampleId(matches[0]!.id);
                        setFailedId(null);
                      }
                    }}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item} (
                        {item === "All samples"
                          ? samples.length
                          : samples.filter((sample) => sample.category === item)
                              .length}
                        )
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ws-search">
                  <Search size={17} aria-hidden="true" />
                  <label className="ws-sr-only" htmlFor="ws-search-input">
                    Find a sample
                  </label>
                  <input
                    id="ws-search-input"
                    type="search"
                    placeholder="Search samples"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div className="ws-list-meta" aria-live="polite">
                  {visibleSamples.length}{" "}
                  {visibleSamples.length === 1 ? "sample" : "samples"} available
                  {!visibleSamples.some(
                    (sample) => sample.id === current.id,
                  ) && (
                    <span className="ws-filter-note">
                      {" "}
                      · Current preview retained
                    </span>
                  )}
                </div>
                <div
                  className="ws-library-list"
                  aria-label="Available work samples"
                >
                  {visibleSamples.length === 0 && (
                    <div className="ws-empty">
                      No matching samples. Try a different search or clear the
                      filters.
                      <button
                        type="button"
                        className="ws-reset"
                        onClick={() => {
                          setQuery("");
                          setCategory("All samples");
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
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
                        <small>{sample.category}</small>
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
                  <h3>{current.title}</h3>
                  <dl className="ws-project-meta">
                    <div>
                      <dt>Project ID</dt>
                      <dd>{current.projectId}</dd>
                    </div>
                    <div>
                      <dt>Scope</dt>
                      <dd>{current.scope}</dd>
                    </div>
                  </dl>
                </div>
                <span className="ws-read-only">Read-only excerpt</span>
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
                    {current.hasSummary ? (
                      <ViewSwitch
                        summary={showSummary}
                        onChange={setSummaryView}
                      />
                    ) : (
                      <>
                        <strong>{current.sheets[0]?.label}</strong>
                        <small>Worksheet excerpt</small>
                      </>
                    )}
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
                    disabled={!selectedSheet}
                    aria-label="Expand worksheet"
                    title="Expand worksheet"
                  >
                    <Maximize2 size={19} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div
                className="ws-content-panel"
                role="region"
                aria-label="Worksheet preview"
              >
                {selectedSheet ? (
                  <SheetTable
                    key={`${current.id}-${showSummary ? "summary" : "details"}`}
                    sheet={selectedSheet}
                    zoom={zoom}
                  />
                ) : (
                  <div className="ws-load-state" role="status">
                    {failed ? (
                      <>
                        <p>We couldn’t load this worksheet preview.</p>
                        <button
                          type="button"
                          className="ws-reset"
                          onClick={() => {
                            setFailedId(null);
                            setRetry((value) => value + 1);
                          }}
                        >
                          Try again
                        </button>
                      </>
                    ) : (
                      <p>Loading worksheet…</p>
                    )}
                  </div>
                )}
              </div>
              <div className="ws-viewer-footnote">
                <span>
                  {showSummary
                    ? "Source totals · Not a sum of preview rows"
                    : "Representative excerpt · Scroll to explore"}
                </span>
                {selectedSheet && (
                  <span>
                    {selectedSheet.rows.length - (selectedSheet.header ? 1 : 0)}{" "}
                    sample rows
                  </span>
                )}
              </div>
            </section>
          </div>
          <p className="ws-disclaimer">
            Selected worksheet excerpts, not complete project estimates. Row and
            column references are retained; identifying details may be omitted.
            Project IDs are public sample references, not original client IDs.
            Historical values are for reference only, not current quotations.
            Blank or zero costs may indicate unpriced items.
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
              <p>
                {current.projectId} · {current.scope}
              </p>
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
              {current.hasSummary && (
                <div className="ws-dialog-switch">
                  <ViewSwitch summary={showSummary} onChange={setSummaryView} />
                  <span>
                    {showSummary ? "Source totals" : "Worksheet excerpt"}
                  </span>
                </div>
              )}
              <div
                className="ws-content-panel"
                role="region"
                aria-label="Expanded worksheet preview"
              >
                {selectedSheet && (
                  <SheetTable
                    key={`${current.id}-${showSummary ? "summary" : "details"}`}
                    sheet={selectedSheet}
                    zoom={zoom}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
