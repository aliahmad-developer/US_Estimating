"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type TransitionEvent } from "react";

import { serviceDefinitions } from "@/features/services/service-definitions";
import ImageLoadingPlaceholder from "@/components/ui/image-loading-placeholder";

const INTERVAL_MS = 5000;
// A manual choice interrupts rotation, but does not disable it for the session.
const MANUAL_IDLE_MS = 6500;
const POINTER_IDLE_MS = 6500;
// Avoid a new timeout on every pixel of pointer movement on desktop.
const POINTER_SAMPLE_MS = 180;

const services = serviceDefinitions.map((service) => ({
  slug: service.slug,
  title: service.title,
  outputs: service.outputs,
  ...service.showcase,
}));

type Direction = -1 | 1;
const lastIndex = services.length - 1;
const slides = [
  { service: services[lastIndex], sourceIndex: lastIndex, clone: true, key: "clone-last" },
  ...services.map((service, index) => ({ service, sourceIndex: index, clone: false, key: service.slug })),
  { service: services[0], sourceIndex: 0, clone: true, key: "clone-first" },
];

export default function ServiceShowcaseCarousel() {
  const [active, setActive] = useState(0);
  // The two extra positions allow a forward motion from 4 to 1 (and backward 1 to 4).
  const [position, setPosition] = useState(1);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const resetting = useRef(false);
  const [manualSelection, setManualSelection] = useState(false);
  const manualTimer = useRef<number | null>(null);
  const pointerTimer = useRef<number | null>(null);
  const pointerSample = useRef(Number.NEGATIVE_INFINITY);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number; identifier: number } | null>(null);

  // Clear idle timeouts on unmount; each interaction refreshes its own timer.
  useEffect(() => () => {
    if (manualTimer.current !== null) window.clearTimeout(manualTimer.current);
    if (pointerTimer.current !== null) window.clearTimeout(pointerTimer.current);
  }, []);

  const markManualInteraction = useCallback(() => {
    setManualSelection(true);
    if (manualTimer.current !== null) window.clearTimeout(manualTimer.current);
    manualTimer.current = window.setTimeout(() => {
      setManualSelection(false);
      manualTimer.current = null;
    }, MANUAL_IDLE_MS);
  }, []);

  // Hover pauses movement while someone is actively exploring the carousel.
  // A stationary pointer is not a permanent pause after clicking Next/Previous.
  const markPointerActivity = useCallback(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const now = performance.now();
    if (now - pointerSample.current < POINTER_SAMPLE_MS) return;
    pointerSample.current = now;
    setHovered(true);
    if (pointerTimer.current !== null) window.clearTimeout(pointerTimer.current);
    pointerTimer.current = window.setTimeout(() => {
      setHovered(false);
      pointerTimer.current = null;
    }, POINTER_IDLE_MS);
  }, []);

  const clearPointerActivity = useCallback(() => {
    pointerSample.current = Number.NEGATIVE_INFINITY;
    setHovered(false);
    if (pointerTimer.current !== null) window.clearTimeout(pointerTimer.current);
    pointerTimer.current = null;
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduceMotion(media.matches);
    media.addEventListener("change", updateMotion);
    updateMotion();
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    updateVisibility();
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const stopped = manualSelection || hovered || focused || touching || reduceMotion || !visible || !pageVisible;
  useEffect(() => {
    if (stopped) return;
    const timer = window.setInterval(() => {
      if (resetting.current) return;
      setActive((current) => (current + 1) % services.length);
      setPosition((current) => current + 1);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [stopped]);

  const select = useCallback((next: number) => {
    if (resetting.current) return;
    const index = (next + services.length) % services.length;
    if (index === active) return;
    const goForwardAcrossEnd = active === lastIndex && index === 0;
    const goBackwardAcrossStart = active === 0 && index === lastIndex;
    setPosition(reduceMotion ? index + 1 : goForwardAcrossEnd ? services.length + 1 : goBackwardAcrossStart ? 0 : index + 1);
    setActive(index);
    markManualInteraction();
    setAnnouncement(`${services[index].title}, service ${index + 1} of ${services.length}`);
  }, [active, reduceMotion, markManualInteraction]);

  const step = (direction: Direction) => select(active + direction);

  const onSlideTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (position !== 0 && position !== services.length + 1) return;
    resetting.current = true;
    setMotionEnabled(false);
    setPosition(position === 0 ? services.length : 1);
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      setMotionEnabled(true);
      resetting.current = false;
    }));
  };

  return (
    <div
      ref={rootRef}
      className="sov-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Explore our four core services"
      onMouseEnter={markPointerActivity}
      onMouseMove={markPointerActivity}
      onMouseLeave={clearPointerActivity}
      onFocusCapture={(event) => {
        // Clicking an arrow may focus it; that must not disable autoplay forever.
        // Keyboard focus intentionally retains a pause for accessibility.
        setFocused((event.target as HTMLElement).matches(":focus-visible"));
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onTouchStart={(event) => {
        setTouching(true);
        const t = event.touches[0];
        const interactive = (event.target as Element).closest("a, button, input, textarea, select, summary");
        touchStart.current = event.touches.length === 1 && t && !interactive
          ? { x: t.clientX, y: t.clientY, identifier: t.identifier }
          : null;
      }}
      onTouchEnd={(event) => {
        setTouching(event.touches.length > 0);
        const start = touchStart.current;
        touchStart.current = null;
        if (!start || event.touches.length) return;
        const t = Array.from(event.changedTouches).find((touch) => touch.identifier === start.identifier);
        if (!t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
      }}
      onTouchCancel={() => { touchStart.current = null; setTouching(false); }}
    >
      <div className="sov-carousel-viewport">
        <div
          className="sov-carousel-track"
          onTransitionEnd={onSlideTransitionEnd}
          style={{ transform: `translate3d(-${position * 100}%,0,0)`, transition: motionEnabled ? undefined : "none" }}
        >
          {slides.map(({ service, sourceIndex, clone, key }) => (
            <div
              className="sov-slide"
              key={key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${sourceIndex + 1} of ${services.length}: ${service.title}`}
              aria-hidden={clone || active !== sourceIndex}
              inert={clone || active !== sourceIndex}
            >
              <div className="sov-slide-copy">
                <p className="sov-slide-purpose">{service.purpose}</p>
                <h3>{service.title}</h3>
                <p className="sov-slide-description">{service.description}</p>
                <div className="sov-slide-outputs">
                  <p>Typical deliverables</p>
                  <ul>{service.outputs.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                <Link href={`/services/${service.slug}`} className="sov-slide-link" data-ui-press="button" prefetch={false}>
                  {service.action} <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
              </div>
              <div className="sov-slide-artwork">
                <ImageLoadingPlaceholder />
                <Image
                  src={service.image}
                  alt={service.alt}
                  fill
                  sizes="(max-width: 620px) 92vw, (max-width: 1020px) 54vw, 44vw"
                  quality={80}
                  loading="lazy"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="sov-carousel-controls" aria-label="Carousel navigation">
        <button type="button" className="sov-carousel-arrow" data-ui-press="button" aria-label="Previous service" onClick={() => step(-1)}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="sov-carousel-dots" role="group" aria-label="Select a service">
          {services.map((service, index) => (
            <button
              type="button"
              key={service.slug}
              aria-label={`Show ${service.title} (${index + 1} of ${services.length})`}
              aria-current={active === index ? "step" : undefined}
              className={`sov-carousel-dot${active === index ? " is-active" : ""}`} data-ui-press="button"
              onClick={() => select(index)}
            ><span aria-hidden="true" /></button>
          ))}
        </div>
        <button type="button" className="sov-carousel-arrow" data-ui-press="button" aria-label="Next service" onClick={() => step(1)}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      <span className="sov-visually-hidden" role="status" aria-live="polite">{announcement}</span>
    </div>
  );
}
