import Link from "next/link";
import Image from "next/image";
import packageInfo from "../../../package.json";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

const links = [
  { label: "Services", mobileLabel: "Services", href: "/services" },
  { label: "Trades & Divisions", mobileLabel: "Trades", href: "/trades" },
  { label: "Projects", mobileLabel: "Projects", href: "/projects" },
  { label: "Work Samples", mobileLabel: "Work Samples", href: "/work-samples" },
  {
    label: "Client Reviews",
    mobileLabel: "Client Reviews",
    href: "/testimonials",
  },
  { label: "About Us", mobileLabel: "About Us", href: "/about" },
  { label: "Contact", mobileLabel: "Contact", href: "/contact" },
] as const;

const interactionClass =
  "rounded-sm transition-colors duration-200 motion-reduce:transition-none active:text-[#a34d17] " +
  "hover:text-[#a34d17] hover:underline " +
  "hover:underline-offset-4 " +
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-[#235e8c] " +
  "focus-visible:ring-offset-2";

const contactClass =
  "flex min-h-11 items-center gap-2.5 lg:min-h-7 " + "text-[13px] leading-5";

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-1.5 flex items-center lg:mb-2.5 gap-2 text-[14px] font-bold text-[#173b57]">
      <span
        aria-hidden="true"
        className="h-3.5 w-[3px] shrink-0 rounded-full bg-[#ff973e]"
      />
      {children}
    </h2>
  );
}

export default function SiteFooter() {
  return (
    <footer
      id="footer"
      className="global-footer border-t border-[#c8d7e2] bg-[#e8eff4] text-[#405d72]"
    >
      <div className="shell-container">
        <div className="footer-primary-grid grid gap-y-3 py-4 sm:grid-cols-2 sm:gap-y-4 sm:py-5 sm:gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:py-7">
          <div className="footer-brand-block min-w-0 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              prefetch={false}
              className={`inline-flex min-h-11 items-center gap-2.5 text-[#173b57] ${interactionClass}`}
            >
              <Image
                src="/brand/logo.svg"
                alt="US Estimating home"
                width={332}
                height={109}
                unoptimized
                loading="eager"
                className="h-[34.14px] w-[110px] max-w-full object-fill sm:h-[36.77px] sm:w-[120px]"
              />
            </Link>
            <p className="mt-2 max-w-sm text-[13px] leading-[1.6] text-[#405d72] lg:max-w-[280px]">
              Construction cost estimates, takeoffs, scheduling and planning
              support.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="footer-nav min-w-0 border-t border-[#c8d7e2] pt-3 sm:border-0 sm:pt-0"
          >
            <FooterHeading>Quick links</FooterHeading>
            <ul className="footer-nav-list grid grid-cols-3 gap-x-2 gap-y-0.5 sm:gap-x-3">
              {links.map((link) => (
                <li key={link.href} className="min-w-0">
                  <Link
                    href={link.href}
                    aria-label={link.label}
                    prefetch={false}
                    className={`inline-flex min-h-11 items-center text-[13px] leading-[1.4] lg:min-h-7 ${interactionClass}`}
                  >
                    <span className="xl:hidden">{link.mobileLabel}</span>
                    <span className="hidden xl:inline">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-contact min-w-0 border-t border-[#c8d7e2] pt-3 sm:border-0 sm:pt-0">
            <FooterHeading>Get in touch</FooterHeading>
            <address className="footer-contact-details space-y-0.5 not-italic">
              <a
                href="tel:+17187178306"
                className={`${contactClass} ${interactionClass}`}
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
                className={`${contactClass} ${interactionClass}`}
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
              <div className="flex min-h-7 items-center gap-2.5 text-[13px] leading-5">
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

      <div className="border-t border-[#c8d7e2] bg-[#dce6ee]">
        <div className="shell-container footer-legal flex flex-wrap items-center justify-between gap-x-5 gap-y-0.5 py-2 text-[12px] leading-5">
          <p className="py-1">© {new Date().getFullYear()} US Estimating<span className="ml-2 whitespace-nowrap">{`v${packageInfo.version}`}</span></p>
          <div className="flex flex-wrap items-center gap-x-4">
            <Link
              href="/privacy"
              prefetch={false}
              className={`inline-flex min-h-11 items-center lg:min-h-7 ${interactionClass}`}
            >
              Privacy Policy
            </Link>
            <a
              href="https://x.com/UsEstimating"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center gap-1.5 lg:min-h-7 ${interactionClass}`}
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
