"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

type Turnstile = {
  render(container: HTMLElement, options: {
    sitekey: string;
    action: "contact" | "quote";
    appearance: "interaction-only";
    size: "compact" | "flexible";
    retry: "never";
    "response-field": false;
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
    "before-interactive-callback": () => void;
  }): string;
  remove(id: string): void;
};

const browser = () => window as Window & { turnstile?: Turnstile };
let loadingScript: Promise<Turnstile> | undefined;

function loadScript() {
  const existing = browser().turnstile;
  if (existing) return Promise.resolve(existing);
  loadingScript ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    const timer = window.setTimeout(fail, 10_000);
    function fail() {
      window.clearTimeout(timer);
      script.remove();
      reject();
    }
    script.onerror = fail;
    script.onload = () => {
      const api = browser().turnstile;
      if (!api) return fail();
      window.clearTimeout(timer);
      resolve(api);
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loadingScript = undefined;
    throw error;
  });
  return loadingScript;
}

export type InquiryTurnstileHandle = { verify(): Promise<string | null> };

export default function InquiryTurnstile({ action, ref }: {
  action: "contact" | "quote";
  ref: Ref<InquiryTurnstileHandle>;
}) {
  const container = useRef<HTMLDivElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => () => cancel.current?.(), []);
  useImperativeHandle(ref, () => ({
    async verify() {
      const element = container.current;
      const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
      if (!element || !sitekey) return null;
      setStatus("Running security verification.");
      try {
        const api = await loadScript();
        if (!element.isConnected) return null;
        let widget: string | undefined;
        try {
          return await new Promise<string | null>((resolve) => {
            const fail = () => resolve(null);
            const timer = window.setTimeout(fail, 120_000);
            cancel.current = () => {
              window.clearTimeout(timer);
              fail();
            };
            widget = api.render(element, {
              sitekey,
              action,
              appearance: "interaction-only",
              size: element.clientWidth < 300 ? "compact" : "flexible",
              retry: "never",
              "response-field": false,
              callback: resolve,
              "error-callback": fail,
              "expired-callback": fail,
              "timeout-callback": fail,
              "before-interactive-callback": () => {
                setStatus("Complete the security check to send your enquiry.");
                element.scrollIntoView({ block: "nearest" });
              },
            });
          });
        } finally {
          cancel.current?.();
          cancel.current = null;
          // Each attempt gets a fresh widget/token, including retries after API errors.
          if (widget !== undefined) api.remove(widget);
        }
      } catch {
        return null;
      } finally {
        if (element.isConnected) setStatus("");
      }
    },
  }), [action]);

  return (
    <>
      <div ref={container} />
      <span className="sr-only" role="status">{status}</span>
    </>
  );
}
