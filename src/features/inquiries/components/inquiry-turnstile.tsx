"use client";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

type Turnstile = {
  render(el: HTMLElement, options: {
    sitekey: string; action: "contact" | "quote"; theme: "light";
    appearance: "always"; execution: "render"; size: "compact" | "normal";
    retry: "auto"; "refresh-expired": "auto"; "refresh-timeout": "auto";
    "response-field": false;
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
  }): string;
  reset(id: string): void;
  remove(id: string): void;
};
const browser = () => window as Window & { turnstile?: Turnstile };
let loadingScript: Promise<Turnstile> | undefined;
function loadScript() {
  if (browser().turnstile) return Promise.resolve(browser().turnstile!);
  loadingScript ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    const timer = window.setTimeout(fail, 10000);
    function fail() { window.clearTimeout(timer); script.remove(); reject(new Error("turnstile_load")); }
    script.onerror = fail;
    script.onload = () => {
      const api = browser().turnstile;
      if (!api) return fail();
      window.clearTimeout(timer);
      resolve(api);
    };
    document.head.append(script);
  }).catch((error: unknown) => { loadingScript = undefined; throw error; });
  return loadingScript;
}

export type InquiryTurnstileHandle = { consume(): string | null; refresh(): void };
export default function InquiryTurnstile({ action, ref, onReadyChange }: {
  action: "contact" | "quote"; ref: Ref<InquiryTurnstileHandle>;
  onReadyChange: (ready: boolean) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const api = useRef<Turnstile | null>(null);
  const token = useRef<string | null>(null);
  const readyCallback = useRef(onReadyChange);
  const [status, setStatus] = useState(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ? "Loading security check…" : "Security check unavailable. Please try again later.");
  const [failed, setFailed] = useState(!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
  useEffect(() => { readyCallback.current = onReadyChange; }, [onReadyChange]);
  useImperativeHandle(ref, () => ({
    consume() {
      const value = token.current;
      token.current = null;
      readyCallback.current(false);
      return value;
    },
    refresh() {
      token.current = null;
      readyCallback.current(false);
      setStatus("");
      setFailed(false);
      if (api.current && widget.current) api.current.reset(widget.current);
    },
  }), []);
  useEffect(() => {
    let active = true;
    let observer: ResizeObserver | undefined;
    let size: "normal" | "compact" | undefined;
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
    if (!sitekey) {
      return;
    }
    loadScript().then((loaded) => {
      if (!active || !container.current) return;
      api.current = loaded;
      const render = () => {
        const element = container.current;
        if (!active || !element) return;
        const nextSize = element.clientWidth < 300 ? "compact" : "normal";
        if (nextSize === size) return;
        size = nextSize;
        token.current = null;
        readyCallback.current(false);
        if (widget.current) loaded.remove(widget.current);
        widget.current = loaded.render(element, {
        sitekey, action, theme: "light", appearance: "always", execution: "render",
        size: nextSize,
        retry: "auto", "refresh-expired": "auto", "refresh-timeout": "auto",
        "response-field": false,
        callback: (value) => { if (!active) return; token.current = value; setFailed(false); setStatus(""); readyCallback.current(true); },
        "error-callback": () => { if (!active) return; token.current = null; readyCallback.current(false); setFailed(true); setStatus("Security check could not finish. Please retry."); },
        "expired-callback": () => { if (!active) return; token.current = null; readyCallback.current(false); setStatus(""); },
        "timeout-callback": () => { if (!active) return; token.current = null; readyCallback.current(false); setStatus(""); },
        });
        setStatus("");
      };
      render();
      observer = new ResizeObserver(render);
      observer.observe(container.current);
    }).catch(() => { if (active) { setFailed(true); setStatus("Security check could not load. Please retry."); } });
    return () => {
      active = false;
      observer?.disconnect();
      token.current = null;
      readyCallback.current(false);
      if (api.current && widget.current) api.current.remove(widget.current);
      widget.current = null;
      api.current = null;
    };
  }, [action]);
  return <div className="inquiry-security-check">
    <div ref={container} />
    <p role="status" aria-live="polite" className="inquiry-security-status">{status}</p>
    {failed && <button type="button" className="inquiry-text-action" onClick={() => {
      if (api.current && widget.current) api.current.reset(widget.current);
      else window.location.reload();
      setFailed(false);
      setStatus("Retrying security check…");
    }}>Retry security check</button>}
  </div>;
}
