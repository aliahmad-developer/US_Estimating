"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy } from "lucide-react";
import type { SubmissionResult } from "../hooks/use-inquiry";
import styles from "./inquiry-success-dialog.module.css";

const DURATION = 4000;

type Props = {
  result: SubmissionResult;
  onDismiss: () => void;
  kind?: "contact" | "quote";
};

export default function InquirySuccessDialog({ result, onDismiss, kind = "contact" }: Props) {
  const visible = result.status === "success";
  const reference = result.reference;
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const dismiss = useRef(onDismiss);
  const titleId = useId();
  const descriptionId = useId();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copying = useRef(false);

  useEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);

  useEffect(() => {
    if (!visible) return;
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    if (!element.open) element.showModal();
    document.body.style.overflow = "hidden";
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [visible, reference]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => dismiss.current(), DURATION);
    return () => window.clearTimeout(timer);
  }, [visible, reference]);

  // A native modal makes elements outside it inert. Keep the fallback input
  // inside the dialog, so it remains focusable and selectable.
  function copyWithSelection(value: string) {
    const element = dialog.current;
    if (!element?.open) return false;
    const previous = document.activeElement instanceof HTMLElement
      ? document.activeElement : null;
    const field = document.createElement("textarea");
    field.value = value;
    field.readOnly = true;
    field.tabIndex = -1;
    field.className = styles.clipboardFallback;
    element.appendChild(field);
    try {
      field.focus({ preventScroll: true });
      field.select();
      field.setSelectionRange(0, value.length);
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      if (element.open && previous?.isConnected) {
        previous.focus({ preventScroll: true });
      }
    }
  }

  async function copyReference() {
    if (!reference || copying.current) return;
    copying.current = true;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(reference);
          copied = true;
        } catch {
          copied = copyWithSelection(reference);
        }
      } else {
        copied = copyWithSelection(reference);
      }
    } finally {
      copying.current = false;
      if (dialog.current?.open) setCopyState(copied ? "copied" : "failed");
    }
  }

  if (!visible) return null;
  return createPortal(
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
      <div className={styles.card}>
        <div className={styles.art} aria-hidden="true">
          {kind === "contact" ? (
            <svg className={styles.artwork} viewBox="0 0 320 190" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g className={styles.phone}>
                <ellipse cx="154" cy="164" rx="63" ry="5" fill="#86AEC5" opacity=".13" />
                <g transform="translate(88 25) scale(6)">
                  <g className={styles.handset}>
                    <path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                      fill="#F5FAFD"
                      stroke="#174864"
                      strokeWidth=".65"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M2.7 5.5h6.7M18.3 15.1v6.5" stroke="#86AEC5" strokeWidth=".32" strokeLinecap="round" />
                  </g>
                  <g className={styles.trajectory} stroke="#79A8C1" strokeWidth=".55" strokeLinecap="round">
                    <path d="M15 4a5 5 0 0 1 5 5" />
                    <path d="M15 1a8 8 0 0 1 8 8" />
                  </g>
                </g>
              </g>
              <g className={styles.stamp}>
                <circle cx="249" cy="45" r="19" fill="#27846C" />
                <path d="m239 45 7 7 14-15" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </svg>
          ) : (
          <svg
                  className={styles.artwork}
                  viewBox="0 0 320 190"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    className={styles.trajectory}
                    d="M34 135C64 140 76 126 88 113M232 85c23-24 43-16 60-26"
                    stroke="#7BABC6"
                    strokeWidth="2"
                    strokeDasharray="3 8"
                    strokeLinecap="round"
                  />
                  <g className={styles.flight}>
                    <g className={styles.letter}>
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
                    <g className={styles.envelope}>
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
                  <g className={styles.stamp}>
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
          )}
        </div>
        <div className={styles.message}>
          <h2 ref={heading} tabIndex={-1} id={titleId} className={styles.title}>{kind === "quote" ? "Request submitted" : "Message received"}</h2>
          <p id={descriptionId}>{kind === "quote" ? "Thank you. We’ll review your project details and be in touch." : "Thank you for reaching out. We’ll review your message and be in touch."}</p>
          {reference && (
            <div className={styles.reference}>
              <button type="button" className={styles.copy} data-ui-press="button" onClick={copyReference}>
                {copyState === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                <span aria-live="polite">{copyState === "copied" ? "Reference copied" : copyState === "failed" ? "Copy failed · Retry" : "Copy reference"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
