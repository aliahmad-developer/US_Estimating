"use client";
import { useEffect, useRef, useState } from "react";
import type { InquiryTurnstileHandle } from "../components/inquiry-turnstile";

export type SubmissionResult = {
  status: "success" | "failure" | "idle";
  message: string;
  reference?: string;
  email?: string;
  httpStatus?: number;
  diagnosticId?: string;
  retryAfterSeconds?: number;
  uncertain?: boolean;
};

export function useInquiry() {
  const [pending, setPending] = useState(false);
  const [verificationReady, setVerificationReady] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [remainingCooldown, setRemainingCooldown] = useState(0);
  const [result, setResult] = useState<SubmissionResult>({ status: "idle", message: "" });
  const busy = useRef(false);
  const turnstile = useRef<InquiryTurnstileHandle>(null);
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null);
  useEffect(() => {
    if (!cooldownUntil) return;
    const update = () => setRemainingCooldown(Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  async function submit(form: HTMLFormElement) {
    if (busy.current || !verificationReady || remainingCooldown > 0 || !form.reportValidity()) return false;
    busy.current = true;
    setPending(true);
    setResult({ status: "idle", message: "" });
    try {
      const body = new FormData(form);
      const submittedEmail = String(body.get("email") ?? "").trim();
      // Retain the same submission key for retries of the same form contents.
      // File contents are hashed too, so reselecting a different file is not a retry.
      const fields = await Promise.all(Array.from(body.entries()).filter(([name]) => name !== "consent").map(async ([name, value]) => {
        if (typeof value === "string") return [name, value];
        const digest = await crypto.subtle.digest("SHA-256", await value.arrayBuffer());
        return [name, value.name, value.size, Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("")];
      }));
      const fingerprint = JSON.stringify(fields);
      const fingerprintHash = Array.from(new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fingerprint)),
      )).map(b => b.toString(16).padStart(2, "0")).join("");
      if (attempt.current?.fingerprint !== fingerprint) {
        const kind = String(body.get("kind") ?? "");
        let saved: { hash: string; key: string; at: number } | null = null;
        try {
          const raw = sessionStorage.getItem(`us-estimating:${kind}:attempt:v2`);
          const parsed = raw ? JSON.parse(raw) : null;
          if (parsed?.hash === fingerprintHash && typeof parsed.key === "string" &&
              typeof parsed.at === "number" && Date.now() - parsed.at < 24 * 60 * 60 * 1000) saved = parsed;
        } catch { /* Private browsing can disable storage. */ }
        attempt.current = { fingerprint, key: saved?.key ?? crypto.randomUUID() };
        try {
          sessionStorage.setItem(`us-estimating:${kind}:attempt:v2`, JSON.stringify({
            hash: fingerprintHash, key: attempt.current.key, at: saved?.at ?? Date.now(),
          }));
        } catch { /* Submission remains available without storage. */ }
      }
      body.set("submissionKey", attempt.current.key);
      // A token is single-use. Keep it out of the fingerprint and refresh after every attempt.
      const token = turnstile.current?.consume();
      if (!form.isConnected) return false;
      if (!token) {
        setResult({ status: "failure", message: "Please complete the security check to continue.", httpStatus: 400 });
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
        const uncertain = response.ok || (response.status >= 500 && !data);
        const message = response.status === 429
          ? "Too many attempts have been made. Please wait before trying again."
          : response.status === 413
            ? "The uploaded documents are too large. Use a document link for larger files."
            : uncertain
              ? "We could not confirm that your enquiry was received. Your details are still here. Please try again."
              : response.status >= 500
                ? "We're unable to process your request right now. Please try again."
              : typeof data?.message === "string" && data.message.length <= 300
                ? data.message : "Please review your details and try again.";
        const retryHeader = response.status === 429 ? response.headers.get("Retry-After") : null;
        const retryAfter = retryHeader && /^\d{1,3}$/.test(retryHeader) ? Number(retryHeader) : undefined;
        const retryAfterSeconds = retryAfter !== undefined && retryAfter >= 1 && retryAfter <= 900 ? retryAfter : undefined;
        if (retryAfterSeconds) setCooldownUntil(Date.now() + retryAfterSeconds * 1000);
        setResult({ status: "failure", message, httpStatus: response.ok ? 503 : response.status, diagnosticId, retryAfterSeconds, uncertain });
        return false;
      }
      attempt.current = null;
      try { sessionStorage.removeItem(`us-estimating:${body.get("kind")}:attempt:v2`); } catch { /* optional */ }
      setResult({ status: "success", message: data.message || "Thank you. Your enquiry has been received.", reference: data.reference, email: submittedEmail });
      form.reset();
      return true;
    } catch {
      setResult({ status: "failure", message: "We couldn't confirm your submission. Your details have been saved.", httpStatus: 0, uncertain: true });
      return false;
    } finally {
      turnstile.current?.refresh();
      busy.current = false;
      setPending(false);
    }
  }
  return { pending, verificationReady, setVerificationReady, remainingCooldown, result, submit, setResult, turnstile };
}
