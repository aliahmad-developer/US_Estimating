"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { FileUp, Link2, LoaderCircle, Send } from "lucide-react";
import interaction from "@/styles/base/interaction.module.css";
import { useInquiry } from "@/features/inquiries/hooks/use-inquiry";
import InquirySuccessDialog from "./inquiry-success-dialog";
import InquiryErrorDialog from "./inquiry-error-dialog";
import InquiryTurnstile from "./inquiry-turnstile";
const MAX_BYTES = 4 * 1024 * 1024;
export default function QuoteForm() {
  const form = useRef<HTMLFormElement>(null);
  const [scope, setScope] = useState("");
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [fileError, setFileError] = useState("");
  const { pending, result, submit, setResult, turnstile } = useInquiry();

  function dismissFeedback() {
    setResult({ status: "idle", message: "" });
  }

  function retrySubmission() {
    dismissFeedback();
    // Let the modal release focus before running native form validation.
    requestAnimationFrame(() => form.current?.requestSubmit());
  }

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
    if (files.length > 10) {
      setFileError("Upload up to 10 files or share an HTTPS document link.");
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
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentForm = form.current;
    if (!currentForm || pending) return;
    if (!currentForm.reportValidity()) return;
    if (!validateDocuments()) {
      document.getElementById("project-document-zone")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
      return;
    }

    // The shared hook resets native fields only after server-confirmed success.
    if (await submit(currentForm)) {
      setScope("");
      setFileNames([]);
      setFileError("");
    }
  }

  return (
    <>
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
                aria-describedby="q-email-hint"
                required
              />
              <span id="q-email-hint" className="field-hint">
                Check your address; your confirmation may include project documents.
              </span>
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
              className={`document-method ${interaction.documentCard}${fileNames.length > 0 ? " has-files" : ""}`}
              id="file-method"
            >
              <div className="document-method-heading">
                <span className={`document-symbol ${interaction.iconTile}`} aria-hidden="true">
                  <FileUp size={20} strokeWidth={1.8} className="block shrink-0" />
                </span>
                <label htmlFor="q-files">Upload project files</label>
              </div>
              <input
                id="q-files"
                name="files"
                type="file"
                multiple
                accept=".pdf,.dwg,.dxf,.xls,.xlsx,.zip,.doc,.docx,.jpg,.jpeg,.png,.webp,.tif,.tiff"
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
                PDF, CAD (DWG/DXF), Excel, Word, images or ZIP. 4 MB combined maximum; share a link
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
            <div className={`document-method ${interaction.documentCard}`} id="link-method">
              <div className="document-method-heading">
                <span className={`document-symbol link-symbol ${interaction.iconTile}`} aria-hidden="true">
                  <Link2 size={20} strokeWidth={1.8} className="block shrink-0" />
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
        <div className="my-4 flex items-start gap-3 text-sm text-slate-600">
          <input
            id="q-consent"
            className="mt-1 shrink-0 accent-orange-500"
            type="checkbox"
            name="consent"
            value="yes"
            aria-describedby="q-consent-policy"
            required
          />
          <div>
            <label htmlFor="q-consent">
              I agree to the handling of my project information.
            </label>{" "}
            <Link
              id="q-consent-policy"
              href="/privacy#privacy-policy-02"
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </div>
        </div>
        <InquiryTurnstile action="quote" ref={turnstile} />
        <div className="form-footer">
          <button
            type="submit"
            className={`button button-primary quote-submit-button ${interaction.action}`}
            disabled={pending}
            aria-busy={pending}
          >
            <span>{pending ? "Submitting…" : "Submit request"}</span>
            {pending ? (
              <LoaderCircle className={interaction.spinner} size={19} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Send className={interaction.actionIcon} size={19} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
          <p>
            We will review your details and prepare a proposal for your
            approval.
          </p>
        </div>
      </form>
      {result.status === "success" && (
        <InquirySuccessDialog
          key={result.reference}
          kind="quote"
          result={result}
          onDismiss={dismissFeedback}
        />
      )}
      {result.status === "failure" && (
        <InquiryErrorDialog
          result={result}
          onDismiss={dismissFeedback}
          onRetry={retrySubmission}
        />
      )}
    </>
  );
}
