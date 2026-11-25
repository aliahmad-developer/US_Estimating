import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

const links = [
  {
    label: "Services",
    mobileLabel: "Services",
    href: "/services",
    connected: false,
  },
  {
    label: "Trades & Divisions",
    mobileLabel: "Trades",
    href: "/trades",
    connected: true,
  },
  {
    label: "Projects",
    mobileLabel: "Projects",
    href: "/projects",
    connected: true,
  },
  {
    label: "Work Samples",
    mobileLabel: "Work Samples",
    href: "/work-samples",
    connected: false,
  },
  {
    label: "Client Reviews",
    mobileLabel: "Client Reviews",
    href: "/testimonials",
    connected: false,
  },
  {
    label: "About Us",
    mobileLabel: "About Us",
    href: "/about",
    connected: true,
  },
  {
    label: "Contact",
    mobileLabel: "Contact",
    href: "/contact",
    connected: false,
  },
] as const;

const interactionClass =
  "rounded-sm transition-colors duration-200 " +
  "hover:text-[#a34d17] hover:underline " +
  "hover:underline-offset-4 " +
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-[#235e8c] " +
  "focus-visible:ring-offset-2";

const contactClass =
  "flex min-h-7 items-center gap-2.5 " + "text-[13px] leading-5";

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="
        mb-2.5 flex items-center gap-2
        text-[14px] font-bold text-[#173b57]
      "
    >
      <span
        aria-hidden="true"
        className="
          h-3.5 w-[3px] shrink-0
          rounded-full bg-[#ff973e]
        "
      />

      {children}
    </h2>
  );
}

export default function SiteFooter() {
  return (
    <footer
      id="footer"
      className="
        global-footer border-t border-[#c8d7e2]
        bg-[#e8eff4] text-[#405d72]
      "
    >
      <div className="shell-container">
        <div
          className="
            grid gap-y-4 py-5
            sm:grid-cols-2 sm:gap-x-8
            lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]
            lg:items-start lg:gap-x-8 lg:py-7
          "
        >
          {/* Brand */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="US Estimating home"
              className={`
                inline-flex items-center gap-2.5
                text-[#173b57] ${interactionClass}
              `}
            >
              <span
                aria-hidden="true"
                className="
                  grid size-8 shrink-0 place-items-center
                  rounded-md border-[1.5px]
                  border-[#235e8c] bg-white/50
                  text-[11px] font-black
                "
              >
                US
              </span>

              <span
                className="
                  text-[15px] font-extrabold
                  tracking-tight
                "
              >
                US ESTIMATING
              </span>
            </Link>

            <p
              className="
                mt-2 max-w-sm text-[13px]
                leading-[1.6] text-[#405d72]
                lg:max-w-[280px]
              "
            >
              Construction cost estimates, takeoffs, scheduling and planning
              support.
            </p>
          </div>

          {/* Quick links */}
          <nav
            aria-label="Footer navigation"
            className="
              min-w-0 border-t border-[#c8d7e2]
              pt-3 sm:border-0 sm:pt-0
            "
          >
            <FooterHeading>Quick links</FooterHeading>

            <ul
              className="
                grid grid-cols-3
                gap-x-2 gap-y-0.5
                sm:gap-x-3
              "
            >
              {links.map((link) => (
                <li key={link.href} className="min-w-0">
                  <Link
                    href={link.href}
                    aria-label={link.label}
                    prefetch={link.connected ? undefined : false}
                    className={`
                      inline-flex min-h-8 items-center
                      text-[13px] leading-[1.4]
                      lg:min-h-7
                      ${interactionClass}
                    `}
                  >
                    <span className="xl:hidden">{link.mobileLabel}</span>

                    <span className="hidden xl:inline">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact information */}
          <div
            className="
              min-w-0 border-t border-[#c8d7e2]
              pt-3 sm:border-0 sm:pt-0
            "
          >
            <FooterHeading>Get in touch</FooterHeading>

            <address className="space-y-0.5 not-italic">
              <a
                href="tel:+17187178306"
                className={`
                  ${contactClass} ${interactionClass}
                `}
              >
                <Phone
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-[#235e8c]"
                />

                <span>+1 718-717-8306</span>
              </a>

              <a
                href="mailto:mf@usestimating.com"
                className={`
                  ${contactClass} ${interactionClass}
                `}
              >
                <Mail
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-[#235e8c]"
                />

                <span className="min-w-0 [overflow-wrap:anywhere]">
                  mf@usestimating.com
                </span>
              </a>

              <div className={contactClass}>
                <MapPin
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-[#235e8c]"
                />

                <span>Valley Stream, New York</span>
              </div>
            </address>
          </div>
        </div>
      </div>

      {/* Copyright and legal links */}
      <div
        className="
          border-t border-[#c8d7e2]
          bg-[#dce6ee]
        "
      >
        <div
          className="
            shell-container flex flex-wrap
            items-center justify-between
            gap-x-5 gap-y-0.5
            py-2 text-[12px] leading-5
          "
        >
          <p className="py-1">© {new Date().getFullYear()} US Estimating</p>

          <div className="flex flex-wrap items-center gap-x-4">
            <Link
              href="/privacy"
              prefetch={false}
              className={`
                inline-flex min-h-7 items-center
                ${interactionClass}
              `}
            >
              Privacy notice (draft)
            </Link>

            <a
              href="https://x.com/UsEstimating"
              target="_blank"
              rel="noopener noreferrer"
              className={`
                inline-flex min-h-7 items-center
                gap-1.5 ${interactionClass}
              `}
            >
              Connect on X
              <ArrowUpRight
                size={13}
                strokeWidth={1.8}
                aria-hidden="true"
                className="text-[#235e8c]"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
