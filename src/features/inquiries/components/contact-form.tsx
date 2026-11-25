"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useInquiry } from "@/features/inquiries/hooks/use-inquiry";
import { useModalFocus } from "@/features/inquiries/hooks/use-modal-focus";
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const reviewDialog = useRef<HTMLDivElement>(null);
  const [review, setReview] = useState(false);
  const { pending, result, submit } = useInquiry();
  useModalFocus(review, reviewDialog, () => setReview(false));
  const [details, setDetails] = useState<Record<string, string>>({});
  function preview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = form.current;
    if (!f?.reportValidity()) return;
    const data = new FormData(f);
    setDetails(
      Object.fromEntries(
        [...data.entries()].filter(([, v]) => typeof v === "string"),
      ) as Record<string, string>,
    );
    setReview(true);
  }
  async function send() {
    if (!form.current) return;
    const success = await submit(form.current);
    if (success) setReview(false);
  }
  return (
    <>
      {result.status === "success" && (
        <div className="ui-success" role="status">
          {result.message}
          {result.reference && (
            <>
              {" "}
              Reference: <strong>{result.reference}</strong>
            </>
          )}
        </div>
      )}
      <form
        id="contact-form"
        data-form-type="contact"
        ref={form}
        onSubmit={preview}
      >
        <input type="hidden" name="kind" value="contact" />
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Leave blank</label>
          <input
            id="contact-website"
            tabIndex={-1}
            autoComplete="off"
            name="website"
          />
        </div>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="contact-name">
              Full name <span className="required-mark">*</span>
            </label>
            <input
              id="contact-name"
              autoComplete="name"
              maxLength={120}
              name="fullName"
              placeholder="Your full name"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="contact-email">
              Email address <span className="required-mark">*</span>
            </label>
            <input
              type="email"
              id="contact-email"
              autoComplete="email"
              maxLength={254}
              name="email"
              placeholder="you@company.com"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="contact-phone">
              Phone <span className="optional">Optional</span>
            </label>
            <input
              type="tel"
              id="contact-phone"
              autoComplete="tel"
              maxLength={40}
              name="phone"
              placeholder="Phone number"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-topic">
              Topic <span className="optional">Optional</span>
            </label>
            <select id="contact-topic" name="topic" defaultValue="">
              <option value="">Select a topic (optional)</option>
              {[
                "General question",
                "Existing enquiry",
                "Partnership or business",
                "Other",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="contact-message">
              Your message <span className="required-mark">*</span>
            </label>
            <textarea
              id="contact-message"
              maxLength={3000}
              minLength={10}
              name="message"
              placeholder="Tell us how we can help..."
              required
            />
            <span className="field-hint">
              Please do not include confidential drawings in this message.
            </span>
          </div>
        </div>
        <label className="my-4 flex items-start gap-3 text-sm text-slate-600">
          <input
            type="checkbox"
            name="consent"
            value="yes"
            required
            className="mt-1 accent-orange-500"
          />{" "}
          I agree to US Estimating processing these details to respond to my
          enquiry.{" "}
        </label>
        <div className="form-footer">
          <button className="button button-primary" type="submit">
            Review message →
          </button>
          <p>Review the details before submitting your enquiry.</p>
        </div>
        {result.status === "failure" && (
          <p className="ui-error" role="alert">
            {result.message}
          </p>
        )}
      </form>
      {review && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/65 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setReview(false);
          }}
        >
          <div
            ref={reviewDialog}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-review-title"
          >
            <h2 className="mb-3 text-2xl font-bold" id="contact-review-title">
              Review your message
            </h2>
            <dl className="max-h-64 space-y-2 overflow-y-auto text-sm">
              {Object.entries(details)
                .filter(([k]) => !["kind", "website"].includes(k))
                .map(([k, v]) => (
                  <div className="border-b border-slate-100 pb-2" key={k}>
                    <dt className="font-bold capitalize text-slate-600">{k}</dt>
                    <dd className="break-words whitespace-pre-wrap">
                      {v || "—"}
                    </dd>
                  </div>
                ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setReview(false)}
                className="rounded-lg border border-slate-300 px-5 py-3 font-bold"
              >
                Edit details
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={send}
                className="ui-button"
              >
                {pending ? "Submitting..." : "Confirm & send"}
              </button>
            </div>
            {result.status === "failure" && (
              <p className="ui-error" role="alert">
                {result.message}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
