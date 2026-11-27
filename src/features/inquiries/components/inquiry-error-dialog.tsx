"use client";

import { useEffect, useId, useRef } from "react";
import { ArrowLeft, RotateCw, X } from "lucide-react";
import type { SubmissionResult } from "../hooks/use-inquiry";
import styles from "./inquiry-error-dialog.module.css";

type Props = {
  result: SubmissionResult;
  onDismiss: () => void;
  onRetry: () => void;
};

// Native dialog supplies modal focus containment and inert background content.
export default function InquiryErrorDialog({ result, onDismiss, onRetry }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const failed = result.status === "failure";
  const status = result.httpStatus;
  const retryable = status === 0 || status === 408 || (status !== undefined && status >= 500);
  const title = status === 429 ? "Please try again later" : status === 413 ? "Files are too large" : retryable ? "Couldn't send just now" : "Please review your details";
  const message = retryable
    ? "Your details are still here. Please try again."
    : status === 429
      ? "Too many attempts. Please wait a few minutes before trying again."
      : result.message;

  useEffect(() => {
    if (!failed) return;
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element.open) element.showModal();
    closeButton.current?.focus();
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [failed]);

  if (!failed) return null;

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); onDismiss(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onDismiss();
      }}
    >
      <div className={styles.content}>
        <div className={styles.heading}>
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
          <div className={styles.copy}>
            <h2 id={titleId} className={styles.title}>{title}</h2>
            <p id={descriptionId} className={styles.description}>{message}</p>
          </div>
        </div>
        {result.diagnosticId && (
          <details className={styles.reference}>
            <summary>Support details</summary>
            <span>Reference: {result.diagnosticId}</span>
          </details>
        )}
        <div className={styles.actions}>
          <button
            ref={closeButton}
            type="button"
            className={retryable ? styles.secondary : styles.primary}
            data-ui-press="button"
            onClick={onDismiss}
            aria-label={retryable ? "Back to form" : undefined}
          >
            {status === 429 ? (
              <X size={16} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>{retryable ? "Back" : status === 429 ? "Close" : "Review details"}</span>
          </button>
          {retryable && (
            <button type="button" className={styles.primary} data-ui-press="button" onClick={onRetry}>
              <RotateCw size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Try again</span>
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
