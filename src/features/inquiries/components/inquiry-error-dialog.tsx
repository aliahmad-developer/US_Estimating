"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, RotateCw } from "lucide-react";
import type { SubmissionResult } from "../hooks/use-inquiry";
import styles from "./inquiry-error-dialog.module.css";
import shared from "./inquiry-success-dialog.module.css";

type Props = {
  result: SubmissionResult;
  onDismiss: () => void;
  onRetry: () => void;
};

// Native dialog supplies modal focus containment and inert background content.
export default function InquiryErrorDialog({ result, onDismiss, onRetry }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const dismissRef = useRef(onDismiss);
  useEffect(() => { dismissRef.current = onDismiss; }, [onDismiss]);
  const titleId = useId();
  const descriptionId = useId();
  const failed = result.status === "failure";
  const status = result.httpStatus;
  const rateLimited = status === 429;
  const retryable = status === 0 || status === 408 || (status !== undefined && status >= 500);
  const title = status === 429 ? "Submission limit reached" : status === 413 ? "Files are too large" : retryable ? "Couldn't send just now" : "Please review your details";
  const remaining = result.retryAfterSeconds;
  const minutes = remaining && remaining > 0 ? Math.ceil(remaining / 60) : 0;
  const wait = minutes === 1 ? "about a minute" : minutes > 1 ? `about ${minutes} minutes` : "";
  const message = retryable
    ? "Your details are still here. Please try again."
    : status === 429
      ? wait
        ? `Your details are still here. Try again in ${wait}.`
        : "Your details are still here. Please wait before trying again."
      : result.message;

  useEffect(() => {
    if (!failed) return;
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element.open) element.showModal();
    if (rateLimited) heading.current?.focus();
    else closeButton.current?.focus();
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [failed, rateLimited]);

  useEffect(() => {
    if (!failed || !rateLimited) return;
    const timer = window.setTimeout(() => dismissRef.current(), 4000);
    return () => window.clearTimeout(timer);
  }, [failed, rateLimited]);

  if (!failed || typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialog}
      className={shared.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); onDismiss(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onDismiss();
      }}
    >
      <div className={rateLimited ? shared.card : shared.frame}>
        <div className={shared.art} aria-hidden="true">
          <svg className={styles.symbol} aria-hidden="true" viewBox="0 0 52 52" fill="none">
            <rect x="13" y="5" width="26" height="33" rx="3" fill="#fff" stroke="#A4C3D5" strokeWidth="1.5" />
            <path d="M19 12h11M19 17h14M19 22h10" stroke="#A4C3D5" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="4" y="22" width="44" height="25" rx="4" fill="#F1F6FA" stroke="#174864" strokeWidth="1.6" />
            <path d="m6 24 20 13 20-13" fill="#DEECF4" stroke="#174864" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="m6 45 14-12m26 12L32 33" stroke="#86AEC5" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="43" cy="10" r="8" fill="#FFF2E7" stroke="#C57A36" strokeWidth="1.2" />
            <path d="M43 6.5v4" stroke="#A35A24" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="43" cy="13.5" r=".95" fill="#A35A24" />
          </svg>
        </div>
        <div className={shared.message}>
          <h2 ref={heading} tabIndex={-1} id={titleId} className={shared.title}>{title}</h2>
          <p id={descriptionId}>{message}</p>
          {result.diagnosticId && (
            <details className={styles.reference}>
              <summary>Support details</summary>
              <span>Reference: {result.diagnosticId}</span>
            </details>
          )}
          {!rateLimited && <div className={styles.actions}>
            <button
              ref={closeButton}
              type="button"
              className={retryable ? styles.secondary : styles.primary}
              data-ui-press="button"
              onClick={onDismiss}
              aria-label={retryable ? "Back to form" : undefined}
            >
              <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>{retryable ? "Back" : "Review details"}</span>
            </button>
            {retryable && (
              <button type="button" className={styles.primary} data-ui-press="button" onClick={onRetry}>
                <RotateCw size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>Try again</span>
              </button>
            )}
          </div>}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
