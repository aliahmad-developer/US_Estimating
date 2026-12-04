"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  FileSpreadsheet,
  Info,
  Layers3,
  Mail,
  Menu,
  X,
  Send,
} from "lucide-react";

const services = [
  [
    "Cost Estimating",
    "/services/construction-cost-estimating",
    "Budgets & bids",
  ],
  ["Quantity Takeoffs", "/services/quantity-takeoff", "Measured quantities"],
  [
    "Construction Scheduling",
    "/services/construction-scheduling",
    "Timelines & milestones",
  ],
  ["Project Planning", "/services/construction-planning", "Scope & resources"],
] as const;

const links = [
  ["Trades", "/trades", Layers3],
  ["Projects", "/projects", Building2],
  ["Work Samples", "/work-samples", FileSpreadsheet],
  ["About", "/about", Info],
  ["Contact", "/contact", Mail],
] as const;

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const servicesToggle = useRef<HTMLButtonElement>(null);
  const servicesGroup = useRef<HTMLDivElement>(null);
  const mobileMenu = useRef<HTMLDivElement>(null);
  const quoteAction = useRef<HTMLAnchorElement>(null);
  const openState = useRef({ menuOpen: false, servicesOpen: false });
  const keyboardMode = useRef(false);
  const scrollState = useRef({ lastY: 0, down: 0, up: 0 });

  useEffect(() => {
    const node = header.current;
    if (!node) return;
    const frame = window.requestAnimationFrame(() => {
      setMenuOpen(false);
      setServicesOpen(false);
      node.dataset.hidden = "false";
      node.dataset.scrolled = String(window.scrollY > 16);
      scrollState.current = { lastY: window.scrollY, down: 0, up: 0 };
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    openState.current = { menuOpen, servicesOpen };
    if (menuOpen || servicesOpen)
      header.current?.setAttribute("data-hidden", "false");
  }, [menuOpen, servicesOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      mobileMenu.current
        ?.querySelector<HTMLElement>("button:not([disabled]), a[href]")
        ?.focus();
    });
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !mobileMenu.current) return;
      // The visible quote and close controls remain part of the dialog's tab cycle.
      const items = [
        quoteAction.current,
        menuButton.current,
        ...Array.from(
          mobileMenu.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ),
      ].filter(
        (element): element is HTMLElement =>
          element !== null && element.getClientRects().length > 0,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", trapFocus);
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openState.current.menuOpen) {
        setMenuOpen(false);
        window.requestAnimationFrame(() => menuButton.current?.focus());
      } else if (openState.current.servicesOpen) {
        setServicesOpen(false);
        window.requestAnimationFrame(() => servicesToggle.current?.focus());
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        servicesGroup.current &&
        !servicesGroup.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    };
    const onDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      } else {
        setServicesOpen(false);
      }
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    desktop.addEventListener("change", onDesktopChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onDesktopChange);
    };
  }, []);

  useEffect(() => {
    const node = header.current;
    if (!node) return;
    let queued = false;
    let frame = 0;
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Tab" || event.key.startsWith("Arrow"))
        keyboardMode.current = true;
    };
    const pointer = () => {
      keyboardMode.current = false;
    };
    const focus = () => {
      if (keyboardMode.current) node.dataset.hidden = "false";
    };
    const measure = () => {
      queued = false;
      const y = Math.max(0, window.scrollY);
      const diff = y - scrollState.current.lastY;
      const hasKeyboardFocus =
        keyboardMode.current && node.contains(document.activeElement);
      const scrolled = String(y > 16);
      if (node.dataset.scrolled !== scrolled) node.dataset.scrolled = scrolled;
      if (
        y < 100 ||
        openState.current.menuOpen ||
        openState.current.servicesOpen ||
        hasKeyboardFocus
      ) {
        if (node.dataset.hidden !== "false") node.dataset.hidden = "false";
        scrollState.current.down = 0;
        scrollState.current.up = 0;
      } else if (diff > 1) {
        scrollState.current.down += diff;
        scrollState.current.up = 0;
        if (scrollState.current.down > 48 && node.dataset.hidden !== "true")
          node.dataset.hidden = "true";
      } else if (diff < -1) {
        scrollState.current.up -= diff;
        scrollState.current.down = 0;
        if (scrollState.current.up > 20 && node.dataset.hidden !== "false")
          node.dataset.hidden = "false";
      }
      scrollState.current.lastY = y;
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      frame = window.requestAnimationFrame(measure);
    };
    document.addEventListener("keydown", keyboard);
    document.addEventListener("pointerdown", pointer, { passive: true });
    node.addEventListener("focusin", focus);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("pointerdown", pointer);
      node.removeEventListener("focusin", focus);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const closeMobile = (restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus)
      window.requestAnimationFrame(() => menuButton.current?.focus());
  };
  // One hover boundary for both the Services link, chevron and dropdown.
  // The dropdown remains open while moving from the label into its menu.
  const onServicesHover = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setServicesOpen(true);
  };
  const onServicesLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    // Avoid collapsing the menu beneath someone using the keyboard.
    if (
      keyboardMode.current &&
      servicesGroup.current?.contains(document.activeElement)
    )
      return;
    setServicesOpen(false);
  };

  return (
    <>
      <header
        ref={header}
        id="site-header"
        data-hidden="false"
        data-scrolled="false"
        className="global-header fixed inset-x-0 top-0 z-[90] h-[76px] border-b border-[#d9e3eb]/85 bg-white/95 backdrop-blur-lg transition-transform duration-300 data-[hidden=true]:-translate-y-full data-[scrolled=true]:shadow-[0_12px_36px_rgba(16,44,73,.08)]"
      >
        <div className="shell-container flex h-full items-center justify-between gap-5">
          <Link
            href="/"
            prefetch={false}
            className="global-brand flex min-h-11 shrink-0 items-center gap-3 text-[#153b5a]"
          >
            <span className="sr-only">US Estimating home</span>
            <Image
              src="/brand/logo.svg"
              alt=""
              width={332}
              height={109}
              unoptimized
              preload
              className="h-[31.52px] w-[102px] object-fill sm:h-[36.77px] sm:w-[120px]"
            />
          </Link>
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 xl:flex"
          >
            <div
              ref={servicesGroup}
              className="global-services-group relative flex items-center"
              onPointerEnter={onServicesHover}
              onPointerLeave={onServicesLeave}
              onBlurCapture={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                )
                  setServicesOpen(false);
              }}
            >
              {/* A single compact visual unit, with separate accessible link and menu controls.
                Services still navigates to its overview; the chevron opens the submenu. */}
              <div className="global-services-control inline-flex h-11 items-center gap-0 whitespace-nowrap">
                <Link
                  href="/services"
                  prefetch={false}
                  aria-current={pathname === "/services" ? "page" : undefined}
                  onClick={() => setServicesOpen(false)}
                  data-section-active={pathname.startsWith("/services/")}
                  className="global-nav-link"
                >
                  Services
                </Link>
                <button
                  ref={servicesToggle}
                  type="button"
                  aria-label="Browse service pages"
                  aria-expanded={servicesOpen}
                  aria-controls="global-services-dropdown"
                  onClick={() => setServicesOpen((value) => !value)}
                  data-ui-press="button"
                  className="global-services-chevron grid h-11 w-7 shrink-0 place-items-center rounded-md border-0 bg-transparent p-0 text-[#245b85] transition-colors hover:text-[#a35320] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#245b85]"
                >
                  <ChevronDown
                    aria-hidden="true"
                    size={15}
                    className={
                      servicesOpen
                        ? "rotate-180 transition-transform duration-200"
                        : "transition-transform duration-200"
                    }
                  />
                </button>
              </div>
              <div
                className="global-services-dropzone absolute left-0 top-full z-[95] w-[310px] pt-2"
                data-open={servicesOpen}
                aria-hidden={!servicesOpen}
                inert={!servicesOpen}
              >
                <div
                  id="global-services-dropdown"
                  className="overflow-hidden rounded-xl border border-[#dae6ec] bg-white p-2 shadow-[0_22px_60px_rgba(12,42,67,.16)]"
                >
                  <div className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#617e92]">
                    Professional services
                  </div>
                  {services.map(([label, href, brief]) => (
                    <Link
                      key={href}
                      href={href}
                      prefetch={false}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={() => setServicesOpen(false)}
                      data-ui-press="card"
                      className="global-service-option flex items-center rounded-lg px-3 py-2 text-[13px] font-semibold text-[#244960] transition-colors hover:bg-[#eff6fa]"
                    >
                      <span>
                        <strong>{label}</strong>
                        <small>{brief}</small>
                      </span>
                    </Link>
                  ))}
                  <Link
                    href="/services"
                    prefetch={false}
                    onClick={() => setServicesOpen(false)}
                    data-ui-press="card"
                    className="global-service-option global-service-all mt-1 block rounded-lg bg-[#eff5f8] px-3 py-3 text-[12px] font-bold text-[#1b5177]"
                  >
                    All services overview{" "}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
            {links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={pathname === href ? "page" : undefined}
                data-section-active={pathname.startsWith(`${href}/`)}
                className="global-nav-link"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="global-header-actions flex shrink-0 items-center gap-3">
            <Link
              ref={quoteAction}
              href="/request-quote"
              prefetch={false}
              aria-label="Get a Quote"
              data-ui-press="button"
              className="global-quote-cta inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#f3a150] px-4 text-[12px] font-extrabold text-[#183149] shadow-[0_8px_22px_rgba(219,126,46,.18)] transition-[transform,background-color] duration-200 hover:-translate-y-[1px] hover:bg-[#ffb46c] sm:px-5"
            >
              <span className="global-quote-label">
                <span className="global-quote-prefix">Get a </span>Quote
              </span>
              <Send
                className="global-quote-arrow"
                size={16}
                aria-hidden="true"
                strokeWidth={1.8}
              />
            </Link>
            <button
              ref={menuButton}
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="global-mobile-menu"
              onClick={() => setMenuOpen((value) => !value)}
              data-ui-press="button"
              className="global-menu-toggle grid size-11 place-items-center rounded-lg border border-[#d3e2eb] text-[#1b5177] xl:hidden"
            >
              {menuOpen ? (
                <X size={21} aria-hidden="true" />
              ) : (
                <Menu size={21} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation"
        aria-hidden="true"
        id="global-mobile-scrim"
        data-open={menuOpen}
        onClick={() => closeMobile(true)}
        className="global-mobile-scrim fixed inset-0 z-[79] bg-[#071827]/45 xl:hidden"
      />
      <div
        ref={mobileMenu}
        id="global-mobile-menu"
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Site navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        data-open={menuOpen}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) closeMobile();
        }}
        className="global-mobile-menu fixed right-0 z-[80] bg-[#f8fbfd] xl:hidden"
      >
        <nav className="global-mobile-inner" aria-label="Mobile navigation">
          <div className="global-mobile-services-group">
            <Link
              href="/services"
              prefetch={false}
              className="global-mobile-services-overview"
              data-section-active={pathname.startsWith("/services/")}
              aria-current={pathname === "/services" ? "page" : undefined}
            >
              <BriefcaseBusiness
                className="global-mobile-link-icon"
                size={19}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>Services</span>
            </Link>
            <div
              className="global-mobile-services-list"
              aria-label="Services subpages"
            >
              {services.map(([label, href]) => (
                <Link
                  className="global-mobile-sub"
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  prefetch={false}
                >
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>
          {links.map(([label, href, Icon]) => (
            <Link
              className="global-mobile-link"
              key={href}
              href={href}
              data-section-active={pathname.startsWith(`${href}/`)}
              aria-current={pathname === href ? "page" : undefined}
              prefetch={false}
            >
              <Icon
                className="global-mobile-link-icon"
                size={19}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
