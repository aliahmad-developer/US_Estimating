"use client";

import { AlertCircle } from "lucide-react";
import type { SubmissionResult } from "../hooks/use-inquiry";

type Kind = "contact" | "quote";

export function submissionFeedback(
  kind: Kind,
  result: SubmissionResult,
  pending: boolean,
  remaining: number,
) {
  const helper =
    kind === "contact"
      ? "We'll get back to you as soon as possible."
      : "We'll review your details and prepare a proposal for your approval.";

  if (pending) {
    return { message: "", tone: "neutral" };
  }

  if (remaining > 0) {
    return {
      message: "Please wait before trying again.",
      tone: "cooldown",
    };
  }

  if (result.status !== "failure") {
    return { message: helper, tone: "neutral" };
  }

  if (result.uncertain || result.httpStatus === 0) {
    return {
      message:
        "Couldn't confirm receipt. Your details are still here. Try again.",
      tone: "error",
    };
  }

  if (result.httpStatus === 429) {
    return result.retryAfterSeconds
      ? {
          message: "You can try submitting again.",
          tone: "neutral",
        }
      : {
          message: "Too many requests. Please try again later.",
          tone: "error",
        };
  }

  if (result.httpStatus === 413) {
    return {
      message: "Files are too large. Share a document link instead.",
      tone: "error",
    };
  }

  if (/security (?:check|verification)/i.test(result.message)) {
    return {
      message: "Please complete the security check and try again.",
      tone: "error",
    };
  }

  if (result.httpStatus === 403) {
    return {
      message: "Unable to send from this page. Please try again later.",
      tone: "error",
    };
  }

  if ((result.httpStatus ?? 0) >= 500) {
    return {
      message: "We couldn't send your request right now. Please try again.",
      tone: "error",
    };
  }

  const validation = [
    "Upload up to 10 non-empty files with a combined maximum of 4 MB.",
    "Provide project documents or an HTTPS link.",
    "Unsupported document format.",
    "Upload timed out. Please try again.",
  ];

  return {
    message: validation.includes(result.message)
      ? result.message
      : "Check your details and try again.",
    tone: "error",
  };
}

export default function InquiryInlineFeedback({
  kind,
  result,
  pending,
  remaining,
}: {
  kind: Kind;
  result: SubmissionResult;
  pending: boolean;
  remaining: number;
}) {
  const { message, tone } = submissionFeedback(
    kind,
    result,
    pending,
    remaining,
  );

  return (
    <div
      id={`${kind}-submission-feedback`}
      className="inquiry-submit-feedback"
      data-tone={tone}
    >
      {tone === "error" && (
        <AlertCircle size={15} strokeWidth={1.8} aria-hidden="true" />
      )}

      <span role="status" aria-live="polite" aria-atomic="true">
        {message}
      </span>
    </div>
  );
}
