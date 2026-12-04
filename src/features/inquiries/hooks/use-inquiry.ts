"use client";
import { useRef, useState } from "react";
import type { InquiryTurnstileHandle } from "../components/inquiry-turnstile";

export type SubmissionResult = {
  status: "success" | "failure" | "idle";
  message: string;
  reference?: string;
  email?: string;
  httpStatus?: number;
  diagnosticId?: string;
  retryAfterSeconds?: number;
};

export function useInquiry() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<SubmissionResult>({ status: "idle", message: "" });
  const busy = useRef(false);
  const turnstile = useRef<InquiryTurnstileHandle>(null);
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null);

  async function submit(form: HTMLFormElement) {
    if (busy.current || !form.reportValidity()) return false;
    busy.current = true;
    setPending(true);
    setResult({ status: "idle", message: "" });
    try {
      const body = new FormData(form);
      const submittedEmail = String(body.get("email") ?? "").trim();
      // Retain the same submission key for retries of the same form contents.
      // File contents are hashed too, so reselecting a different file is not a retry.
      const fields = await Promise.all(Array.from(body.entries()).map(async ([name, value]) => {
        if (typeof value === "string") return [name, value];
        const digest = await crypto.subtle.digest("SHA-256", await value.arrayBuffer());
        return [name, value.name, value.size, Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("")];
      }));
      const fingerprint = JSON.stringify(fields);
      if (attempt.current?.fingerprint !== fingerprint) {
        attempt.current = { fingerprint, key: crypto.randomUUID() };
      }
      body.set("submissionKey", attempt.current.key);
      // Start the challenge only when ready to send, so long form sessions never
      // hold an expiring token. Keep it out of the submission fingerprint.
      const token = await turnstile.current?.verify();
      if (!form.isConnected) return false;
      if (!token) {
        setResult({ status: "failure", message: "Security verification could not be completed. Your details are still here. Please try again.", httpStatus: 400 });
        return false;
      }
      body.set("turnstileToken", token);
      const response = await fetch("/api/inquiries", { method: "POST", body, cache: "no-store" });
      // Hosting gateways can return HTML or an empty response on failure.
      const data = await response.json().catch(() => null) as {
        ok?: boolean; message?: string; reference?: string; diagnosticId?: string;
      } | null;
      if (!response.ok || data?.ok !== true || typeof data.reference !== "string" || !data.reference) {
        const diagnosticId = typeof data?.diagnosticId === "string" && /^[0-9a-f-]{36}$/i.test(data.diagnosticId)
          ? data.diagnosticId : undefined;
        const message = response.status === 429
          ? "Too many attempts have been made. Please wait before trying again."
          : response.status === 413
            ? "The uploaded documents are too large. Use a document link for larger files."
            : response.status >= 500 || response.ok
              ? "We could not confirm that your enquiry was received. Your details are still here. Please try again."
              : typeof data?.message === "string" && data.message.length <= 300
                ? data.message : "Please review your details and try again.";
        const retryHeader = response.status === 429 ? response.headers.get("Retry-After") : null;
        const retryAfter = retryHeader && /^\d{1,3}$/.test(retryHeader) ? Number(retryHeader) : undefined;
        const retryAfterSeconds = retryAfter !== undefined && retryAfter >= 1 && retryAfter <= 900 ? retryAfter : undefined;
        setResult({ status: "failure", message, httpStatus: response.ok ? 503 : response.status, diagnosticId, retryAfterSeconds });
        return false;
      }
      attempt.current = null;
      setResult({ status: "success", message: data.message || "Thank you. Your enquiry has been received.", reference: data.reference, email: submittedEmail });
      form.reset();
      return true;
    } catch {
      setResult({ status: "failure", message: "We could not confirm your submission because of a connection or browser problem. Your details are still here. Please try again or contact us by email.", httpStatus: 0 });
      return false;
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return { pending, result, submit, setResult, turnstile };
}
