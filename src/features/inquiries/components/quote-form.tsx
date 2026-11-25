"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useInquiry } from "@/features/inquiries/hooks/use-inquiry";
const MAX_BYTES = 4 * 1024 * 1024;
// Local Next.js development previews can demonstrate the confirmation animation
// without a backend. Production must receive an actual successful response from
// useInquiry.submit() before displaying "Request submitted" or clearing inputs.
const LOCAL_PREVIEW = process.env.NODE_ENV === "development";
const CONFIRMATION_DURATION_MS = 4000;
export default function QuoteForm() {
  const form = useRef<HTMLFormElement>(null);
  const [scope, setScope] = useState("");
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [fileError, setFileError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [confirmation, setConfirmation] = useState(false);
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confirmation) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => confirmationRef.current?.focus());
    const timer = window.setTimeout(
      () => setConfirmation(false),
      CONFIRMATION_DURATION_MS,
    );

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setConfirmation(false);
      } else if (event.key === "Tab") {
        // The status panel has no buttons. Keep keyboard focus from moving
        // behind the temporary modal until it closes automatically.
        event.preventDefault();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [confirmation]);

  const { pending, result, submit } = useInquiry();
  const validateDocuments = () => {
    if (!form.current) return false;
    const fields = new FormData(form.current);
    const files = fields
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0);
    const url = String(fields.get("planLink") ?? "").trim();
    if (!files.length && !url) {
      setFileError(
        "Upload at least one project document or provide an accessible HTTPS link.",
      );
      return false;
    }
    if (
      files.some((f) => f.size > MAX_BYTES) ||
      files.reduce((s, f) => s + f.size, 0) > MAX_BYTES
    ) {
      setFileError(
        "Direct uploads are limited to 4 MB combined. For larger drawing sets, please share an HTTPS document link.",
      );
      return false;
    }
    setFileError("");
    return true;
  };
  function resetAfterSuccess(currentForm: HTMLFormElement) {
    currentForm.reset();
    setScope("");
    setFileNames([]);
    setFileError("");
    setConfirmation(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentForm = form.current;
    if (!currentForm || pending) return;
    if (!currentForm.reportValidity()) return;
    setSubmissionError("");
    if (!validateDocuments()) {
      document.getElementById("project-document-zone")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
      return;
    }

    if (LOCAL_PREVIEW) {
      // Frontend-only local preview; this branch is excluded from production.
      resetAfterSuccess(currentForm);
      return;
    }

    // Never acknowledge or discard an enquiry until the server confirms it.
    try {
      const success = await submit(currentForm);
      if (success) resetAfterSuccess(currentForm);
    } catch {
      // Keep entered information available so a failed request can be retried.
      setSubmissionError("We couldn't submit your request. Please try again.");
    }
  }

  return (
    <>
      {confirmation &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="quote-send-overlay"
            onPointerDown={(event) => {
              // Dismiss on a backdrop click/tap, not on interaction inside the card.
              if (event.target === event.currentTarget) setConfirmation(false);
            }}
          >
            <div
              ref={confirmationRef}
              className="quote-send-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quote-send-title"
              aria-describedby="quote-send-description"
              tabIndex={-1}
              style={
                {
                  "--quote-confirmation-duration": `${CONFIRMATION_DURATION_MS}ms`,
                } as React.CSSProperties
              }
            >
              <div className="quote-send-art" aria-hidden="true">
                <svg
                  className="quote-send-artwork"
                  viewBox="0 0 320 190"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    className="quote-send-trajectory"
                    d="M34 135C64 140 76 126 88 113M232 85c23-24 43-16 60-26"
                    stroke="#7BABC6"
                    strokeWidth="2"
                    strokeDasharray="3 8"
                    strokeLinecap="round"
                  />
                  <g className="quote-send-envelope-flight">
                    <g className="quote-send-letter">
                      <rect
                        x="105"
                        y="18"
                        width="110"
                        height="119"
                        rx="7"
                        fill="#FFF"
                        stroke="#A4C3D5"
                        strokeWidth="2"
                      />
                      <rect
                        x="121"
                        y="38"
                        width="30"
                        height="5"
                        rx="2.5"
                        fill="#DFA15E"
                      />
                      <path
                        d="M121 60h77M121 72h64M121 84h72M121 96h46"
                        stroke="#BCD0DD"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </g>
                    <g className="quote-send-envelope">
                      <rect
                        x="83"
                        y="88"
                        width="154"
                        height="88"
                        rx="11"
                        fill="#F1F6FA"
                        stroke="#174864"
                        strokeWidth="2.5"
                      />
                      <path
                        d="m88 94 69 47a6 6 0 0 0 6 0l69-47"
                        fill="#DEECF4"
                        stroke="#174864"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m87 172 57-44m89 44-57-44"
                        stroke="#86AEC5"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </g>
                  </g>
                  <g className="quote-send-stamp">
                    <circle cx="252" cy="45" r="20" fill="#27846C" />
                    <path
                      d="m242 45 7 7 14-15"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </div>
              <div className="quote-send-message">
                <h2 id="quote-send-title">Request submitted</h2>
                <p id="quote-send-description">
                  Thank you. We’ll review your project details and be in touch.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
      <form
        id="quote-form"
        data-form-type="quote"
        ref={form}
        onSubmit={handleSubmit}
      >
        <input type="hidden" name="kind" value="quote" />
        <div className="hidden" aria-hidden>
          <label htmlFor="quote-website">Leave blank</label>
          <input
            id="quote-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <fieldset className="form-section quote-wizard-step">
          <legend>
            01 <span className="legend-separator">/</span> Your contact details
          </legend>
          <div className="field-grid contact-fields">
            <div className="field">
              <label htmlFor="q-name">
                Full name <span className="required-mark">*</span>
              </label>
              <input
                id="q-name"
                name="fullName"
                autoComplete="name"
                maxLength={120}
                placeholder="Your name"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="q-email">
                Email address <span className="required-mark">*</span>
              </label>
              <input
                id="q-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="you@company.com"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="q-phone">
                Phone <span className="optional">Optional</span>
              </label>
              <input
                id="q-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                placeholder="Contact number"
              />
            </div>
          </div>
        </fieldset>
        <div className="form-divider" />
        <fieldset className="form-section quote-wizard-step">
          <legend>
            02 <span className="legend-separator">/</span> Project information
          </legend>
          <div className="field-grid project-fields">
            <div className="field">
              <label htmlFor="q-project">
                Project name <span className="required-mark">*</span>
              </label>
              <input
                id="q-project"
                name="projectName"
                maxLength={160}
                placeholder="e.g. Commercial office renovation"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="q-scope">
                Estimate scope <span className="optional">Optional</span>
              </label>
              <select
                id="q-scope"
                name="scope"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option value="">Choose project scope (optional)</option>
                <option value="Entire project / General contractor">
                  Entire project
                </option>
                <option value="Selected trades">Selected trades</option>
              </select>
            </div>
            {scope === "Selected trades" && (
              <div className="field full trade-details" id="trade-details">
                <label htmlFor="q-trades">
                  Which trades? <span className="optional">Optional</span>
                </label>
                <input
                  id="q-trades"
                  name="trades"
                  maxLength={400}
                  placeholder="e.g. Concrete, roofing, masonry"
                />
              </div>
            )}
          </div>
        </fieldset>
        <div className="form-divider" />
        <fieldset className="form-section quote-wizard-step">
          <legend>
            03 <span className="legend-separator">/</span> Project documents{" "}
            <span className="required-mark">*</span>
          </legend>
          <p className="document-help">
            Upload drawings/specifications, share an HTTPS document link, or
            provide both. At least one is required.
          </p>
          <div className="document-grid" id="project-document-zone">
            <div
              className={`document-method${fileNames.length > 0 ? " has-files" : ""}`}
              id="file-method"
            >
              <div className="document-method-heading">
                <span className="document-symbol" aria-hidden>
                  ↑
                </span>
                <label htmlFor="q-files">Upload project files</label>
              </div>
              <input
                id="q-files"
                name="files"
                type="file"
                multiple
                accept=".pdf,.dwg,.dxf,.xls,.xlsx,.zip"
                onChange={(e) => {
                  setFileError("");
                  setFileNames(
                    [...(e.target.files || [])].map(
                      (f) => `${f.name} (${(f.size / 1048576).toFixed(1)} MB)`,
                    ),
                  );
                }}
              />
              <span className="field-hint">
                PDF, DWG, DXF, Excel or ZIP. 4 MB combined maximum; share a link
                for larger files.
              </span>
              <div aria-live="polite" className="file-list">
                {fileNames.map((f) => (
                  <span className="block text-xs" key={f}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="document-method" id="link-method">
              <div className="document-method-heading">
                <span className="document-symbol link-symbol" aria-hidden>
                  ↗
                </span>
                <label htmlFor="q-link">Share a document link</label>
              </div>
              <input
                id="q-link"
                name="planLink"
                type="url"
                pattern="https://.*"
                placeholder="https://drive.google.com/..."
                onChange={() => setFileError("")}
              />
              <span className="field-hint">
                Google Drive, Dropbox or another accessible HTTPS link
              </span>
            </div>
          </div>
          {fileError && (
            <p className="document-error" role="alert">
              {fileError}
            </p>
          )}
          <div className="field notes-field">
            <label htmlFor="q-notes">
              Additional details <span className="optional">Optional</span>
            </label>
            <textarea
              id="q-notes"
              name="notes"
              maxLength={3000}
              rows={3}
              placeholder="Anything our team should know before reviewing the project..."
            />
          </div>
        </fieldset>
        <label className="my-4 flex items-start gap-3 text-sm text-slate-600">
          <input
            className="mt-1 accent-orange-500"
            type="checkbox"
            name="consent"
            value="yes"
            required
          />{" "}
          I agree to the processing of my project information for this
          enquiry.{" "}
        </label>
        <div className="form-footer">
          <button
            type="submit"
            className="button button-primary quote-submit-button"
            disabled={pending}
          >
            <span>{pending ? "Submitting…" : "Submit request"}</span>
            {pending ? (
              <span className="quote-submit-spinner" aria-hidden="true" />
            ) : (
              <svg
                className="quote-submit-arrow"
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            )}
          </button>
          <p>
            We will review your details and prepare a proposal for your
            approval.
          </p>
        </div>
        {!LOCAL_PREVIEW && (submissionError || result.status === "failure") && (
          <p className="ui-error" role="alert">
            {submissionError || result.message}
          </p>
        )}
      </form>
    </>
  );
}
