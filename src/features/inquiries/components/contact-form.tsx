"use client";
import { useRef } from "react";
import { LoaderCircle, Send } from "lucide-react";
import interaction from "@/styles/base/interaction.module.css";
import { useInquiry } from "@/features/inquiries/hooks/use-inquiry";
import InquirySuccessDialog from "./inquiry-success-dialog";
import InquiryErrorDialog from "./inquiry-error-dialog";
import InquiryTurnstile from "./inquiry-turnstile";
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const { pending, result, submit, setResult, turnstile } = useInquiry();
  function dismissFeedback() {
    setResult({ status: "idle", message: "" });
  }

  function retrySubmission() {
    dismissFeedback();
    // Let the modal release focus before running native form validation.
    requestAnimationFrame(() => form.current?.requestSubmit());
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentForm = form.current;
    if (!currentForm || pending || !currentForm.reportValidity()) return;
    await submit(currentForm);
  }
  return (
    <>
      <form
        id="contact-form"
        data-form-type="contact"
        ref={form}
        onSubmit={handleSubmit}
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
              <option value="">Select a topic</option>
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
        <InquiryTurnstile action="contact" ref={turnstile} />
        <div className="form-footer">
          <button
            className={`button button-primary ${interaction.action}`}
            type="submit"
            disabled={pending}
            aria-busy={pending}
          >
            <span>{pending ? "Sending…" : "Send message"}</span>
            {pending ? (
              <LoaderCircle className={interaction.spinner} size={19} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Send className={interaction.actionIcon} size={19} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
          <p>Your message is sent only after the server confirms submission.</p>
        </div>
      </form>
      {result.status === "success" && (
        <InquirySuccessDialog
          key={result.reference}
          kind="contact"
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
