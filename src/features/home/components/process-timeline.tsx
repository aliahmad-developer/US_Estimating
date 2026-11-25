"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";

type Marker = { x: number; top: number; bottom: number; radius: number };
type Geometry = { width: number; height: number; markers: Marker[] };

const steps = [
  { title: "Share your project", body: "Send your drawings and describe the estimating support you need." },
  { title: "Receive a proposal", body: "Get a project-specific fee and proposed delivery timeframe." },
  { title: "Approve the scope", body: "Confirm the proposal before professional work begins." },
  { title: "Receive your files", body: "Review your checked estimate, takeoff or planning documents in the agreed formats." },
] as const;

/** Desktop connectors follow the actual markers. Mobile connectors are anchored
 *  with CSS to their own step, so text wrapping cannot displace them. */
export default function ProcessTimeline() {
  const root = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const media = window.matchMedia("(min-width: 901px)");
    let frame = 0;
    let observer: ResizeObserver | undefined;
    const elements = Array.from(node.querySelectorAll<HTMLElement>(".process-number"));

    const update = () => {
      frame = 0;
      if (!media.matches || elements.length !== 4) {
        setGeometry(null);
        return;
      }
      const box = node.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      const markers = elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.left - box.left + rect.width / 2,
          top: rect.top - box.top,
          bottom: rect.bottom - box.top,
          radius: rect.width / 2,
        };
      });
      const next = { width: Math.round(box.width), height: Math.round(box.height), markers };
      setGeometry((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(node);
      elements.forEach((element) => observer?.observe(element));
    }
    media.addEventListener("change", schedule);
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      media.removeEventListener("change", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Keep the approved drawing: crest, trough, crest. Each segment connects
  // its numbered markers, not a fixed percentage of the card width.
  const connector = (from: Marker, to: Marker, crest: boolean) => {
    const dx = to.x - from.x;
    if (crest) {
      return `M ${from.x} ${from.top - 7} C ${from.x + dx * .16} ${from.top - 80}, ${to.x - dx * .17} ${to.top - 80}, ${to.x} ${to.top - 7}`;
    }
    return `M ${from.x} ${from.bottom + 7} C ${from.x + dx * .18} ${from.bottom + 88}, ${to.x - dx * .18} ${to.bottom + 88}, ${to.x} ${to.bottom + 7}`;
  };

  return <div className="process-track process-flow" id="process-track" ref={root}>
    {geometry && <svg className="process-flow-lines" width={geometry.width} height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <marker id="process-v13-arrowhead" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 1 1 L 7 4.5 L 1 8" fill="none" stroke="#b86a2e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </marker>
      </defs>
      {geometry.markers.slice(0, -1).map((point, i) => <path key={i} className="process-flow-path"
        d={connector(point, geometry.markers[i + 1], i !== 1)} markerEnd="url(#process-v13-arrowhead)"/>)}
    </svg>}
    {steps.map((step, index) => <div className="process-step" key={step.title}>
      <span className="process-number">{String(index + 1).padStart(2, "0")}</span>
      <h3>{step.title}</h3>
      <p>{step.body}</p>
      {index < steps.length - 1 && <span className="process-mobile-connector" aria-hidden="true">
        <span className="process-mobile-dotline" />
        <ArrowDown size={15} strokeWidth={2.2} />
      </span>}
    </div>)}
  </div>;
}
