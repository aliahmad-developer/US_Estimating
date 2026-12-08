"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

type Kind = "contact" | "quote";
const fields: Record<Kind, string[]> = {
  contact: ["fullName", "email", "phone", "topic", "message"],
  quote: ["fullName", "email", "phone", "projectName", "scope", "trades", "notes"],
};
const ttl = 24 * 60 * 60 * 1000;
const key = (kind: Kind) => `us-estimating:${kind}:draft:v1`;

export function useInquiryDraft(kind: Kind, form: RefObject<HTMLFormElement | null>, onRestore?: (values: Record<string, string>) => void) {
  const [restored, setRestored] = useState(false);
  const restoreCallback = useRef(onRestore);
  useEffect(() => { restoreCallback.current = onRestore; }, [onRestore]);
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    try {
      const raw = sessionStorage.getItem(key(kind));
      if (raw) {
        const saved = JSON.parse(raw) as { at?: number; values?: Record<string, string> };
        if (!saved.at || Date.now() - saved.at > ttl) sessionStorage.removeItem(key(kind));
        else {
          for (const name of fields[kind]) {
            if (name === "scope") continue; // Controlled by QuoteForm state.
            const control = element.elements.namedItem(name);
            const value = saved.values?.[name];
            if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) {
              if (typeof value === "string" && !control.value) {
                control.value = value;
              }
            }
          }
          queueMicrotask(() => {
            restoreCallback.current?.(saved.values ?? {});
            setRestored(true);
          });
        }
      }
    } catch { /* Storage may be unavailable. */ }
    let timer: number | undefined;
    const persist = () => {
        const values: Record<string, string> = {};
        let previous: Record<string, string> = {};
        try { previous = JSON.parse(sessionStorage.getItem(key(kind)) || "null")?.values ?? {}; } catch { /* optional */ }
        for (const name of fields[kind]) {
          const control = element.elements.namedItem(name);
          if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement)
            values[name] = control.value;
          else if (typeof previous[name] === "string") values[name] = previous[name];
        }
        if (!Object.values(values).some(Boolean)) return;
        try {
          sessionStorage.setItem(key(kind), JSON.stringify({
            at: Date.now(), values,
          }));
        } catch { /* Do not prevent form use. */ }
    };
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(persist, 150);
    };
    element.addEventListener("input", save);
    element.addEventListener("change", save);
    window.addEventListener("pagehide", persist);
    return () => {
      window.clearTimeout(timer);
      persist();
      element.removeEventListener("input", save);
      element.removeEventListener("change", save);
      window.removeEventListener("pagehide", persist);
    };
  }, [kind, form]);
  const confirmedSuccess = () => {
    try { sessionStorage.removeItem(key(kind)); } catch { /* optional */ }
    setRestored(false);
  };
  return { restored, confirmedSuccess };
}
