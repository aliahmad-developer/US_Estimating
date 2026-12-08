"use client";
import "./inquiry-feedback.css";
import { useRef } from "react";
import { LoaderCircle, Send } from "lucide-react";
import interaction from "@/styles/base/interaction.module.css";
import { useInquiry } from "@/features/inquiries/hooks/use-inquiry";
import { useInquiryDraft } from "@/features/inquiries/hooks/use-inquiry-draft";
import { useInquiryValidation } from "@/features/inquiries/hooks/use-inquiry-validation";
import InquirySuccessDialog from "./inquiry-success-dialog";
import InquiryInlineFeedback from "./inquiry-inline-feedback";
import InquiryTurnstile from "./inquiry-turnstile";
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const { pending, verificationReady, setVerificationReady, remainingCooldown, result, submit, setResult, turnstile } = useInquiry();
  const { confirmedSuccess } = useInquiryDraft("contact", form);
  const { onInvalidCapture, onInputCapture, errorFor, clearErrors } = useInquiryValidation();
  function dismissFeedback() {
    setResult({ status: "idle", message: "" });
  }


  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentForm = form.current;
    if (!currentForm || pending || !currentForm.reportValidity()) return;
    if (await submit(currentForm)) { confirmedSuccess(); clearErrors(); }
  }
  return (
    <>
      <form
        id="contact-form"
        data-form-type="contact"
        ref={form}
        onSubmit={handleSubmit}
        onInvalidCapture={onInvalidCapture}
        onInputCapture={onInputCapture}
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
            {errorFor("fullName")}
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
            {errorFor("email")}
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
            {errorFor("message")}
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
            autoComplete="off"
            required
            className="mt-1 accent-orange-500"
          />{" "}
          I agree to US Estimating processing these details to respond to my
          enquiry.{" "}
        </label>
        {errorFor("consent")}
        <div className="form-footer">
          <div className="inquiry-submit-row">
            <InquiryTurnstile action="contact" ref={turnstile} onReadyChange={setVerificationReady} />
            <button
              className={`button button-primary inquiry-submit-button ${interaction.action}`}
              type="submit"
              disabled={pending || !verificationReady || remainingCooldown > 0}
              aria-busy={pending}
              aria-describedby="contact-submission-feedback"
            >
              <span>{pending ? "Sending…" : "Send message"}</span>
              {pending ? (
                <LoaderCircle className={interaction.spinner} size={19} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Send className={interaction.actionIcon} size={19} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
          <InquiryInlineFeedback kind="contact" result={result} pending={pending} remaining={remainingCooldown} />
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
    </>
  );
}
