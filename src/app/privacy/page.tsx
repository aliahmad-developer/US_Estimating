import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCheck,
  FileCheck2,
  FileText,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import PageShell from "@/components/layout/page-shell";
import { pageMetadata } from "@/lib/seo";
import "./privacy.css";

const title = "Privacy Policy";
const description =
  "How US Estimating collects, uses, protects, and deletes contact information and construction project documents.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/privacy",
});

const handling = [
  {
    number: "01",
    label: "Received",
    detail: "You send an inquiry and any project documents.",
    Icon: FileText,
  },
  {
    number: "02",
    label: "Reviewed",
    detail: "We use the information to respond to your request.",
    Icon: FileCheck2,
  },
  {
    number: "03",
    label: "Deleted",
    detail:
      "Uploaded files are removed from website storage within seven days.",
    Icon: Trash2,
  },
] as const;

const policy = [
  {
    number: "01",
    title: "Information we receive",
    paragraphs: [
      "When you contact us or request a quote, we may receive your name, contact details, message, project description, construction drawings, specifications, and any documents or links you choose to submit.",
      "Our website and hosting services may also process routine technical information such as IP addresses, browser details, and security logs. Please avoid sending unrelated sensitive personal information.",
    ],
  },
  {
    number: "02",
    title: "How we use and share it",
    paragraphs: [
      "We use submissions only to consider your request, communicate with you, prepare a proposal, and maintain website security and operation. We aim to respond promptly and handle project materials with care.",
      "Authorized staff and necessary service providers may process these details. These can include Supabase for application data and Resend for inquiry emails. We do not publish your project documents, use them as work samples, or sell your information.",
      "For quote requests, copies of submitted project documents and links are emailed to our team and the email address you provide. Please ensure your email address is correct and only submit materials you are authorized to share.",
    ],
  },
  {
    number: "03",
    title: "Retention and security",
    paragraphs: [
      "Uploaded project files are scheduled for deletion from website storage seven days after receipt. Inquiry records and copies of documents sent by email may remain as needed to respond to your request or meet legal obligations. Email copies are not removed automatically when website files expire.",
      "Provider backups, delivery records, and security logs may follow separate technical retention cycles. We use reasonable measures to restrict access and protect submissions, but no online transmission or storage system can guarantee absolute security.",
    ],
  },
  {
    number: "04",
    title: "Your choices and website data",
    paragraphs: [
      "You may contact us to request access to, correction of, or deletion of your information, subject to legal requirements. We may use essential cookies or browser storage and technical logs to operate and secure the website.",
      "External websites linked from our pages have their own privacy practices. We may revise this policy when our services or legal obligations change; the effective date below will be updated accordingly.",
    ],
  },
] as const;

export default function PrivacyPage() {
  return (
    <PageShell
      className="route-privacy"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy" },
      ]}
    >
      <main className="privacy-page" id="top">
        <header className="privacy-hero" aria-labelledby="privacy-title">
          <div className="privacy-wrap">
            <nav
              className="design-breadcrumb privacy-breadcrumb"
              aria-label="Breadcrumb"
            >
              <Link href="/" prefetch={false}>
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Privacy Policy</span>
            </nav>
            <div className="privacy-hero-layout">
              <div className="privacy-hero-copy">
                <p className="privacy-kicker">
                  <ShieldCheck size={15} aria-hidden="true" /> PRIVACY POLICY ·
                  HANDLING YOUR INFORMATION
                </p>
                <h1 id="privacy-title">
                  Built on plans.
                  <br />
                  <span>Grounded in trust.</span>
                </h1>
                <p className="privacy-intro">
                  Your drawings and project details deserve the same precision
                  and care as the estimates we prepare. Here is how we handle
                  what you share with us.
                </p>
                <p className="privacy-date">
                  Effective <time dateTime="2026-11-30">November 30, 2026</time>{" "}
                  <span aria-hidden="true">·</span> US Estimating
                </p>
              </div>
              <div className="privacy-drawing" aria-hidden="true">
                <svg viewBox="0 0 360 240" fill="none" role="presentation">
                  <path
                    className="privacy-drawing-grid"
                    d="M20 0V240M60 0V240M100 0V240M140 0V240M180 0V240M220 0V240M260 0V240M300 0V240M340 0V240M0 20H360M0 60H360M0 100H360M0 140H360M0 180H360M0 220H360"
                  />
                  <path
                    className="privacy-drawing-foundation"
                    d="M70 42H265V197H70V42ZM92 64H242V174H92V64ZM167 64V174M92 119H242"
                  />
                  <path
                    className="privacy-drawing-detail"
                    d="M49 42H40V197H49M70 215V224H265V215M281 64H304M281 174H304M101 22H234"
                  />
                  <circle
                    className="privacy-drawing-point"
                    cx="167"
                    cy="119"
                    r="37"
                  />
                  <circle
                    className="privacy-drawing-point privacy-drawing-point-inner"
                    cx="167"
                    cy="119"
                    r="28"
                  />
                  <path
                    className="privacy-drawing-check"
                    d="M153 119L164 130L183 108"
                  />
                  <path
                    className="privacy-drawing-measure"
                    d="M76 34H260M76 31V37M260 31V37"
                  />
                </svg>
                <div className="privacy-drawing-caption">
                  <LockKeyhole size={15} aria-hidden="true" /> Project
                  information, handled with care
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="privacy-wrap privacy-content">
          <section
            className="privacy-handling"
            aria-labelledby="privacy-handling-title"
          >
            <div className="privacy-heading-line">
              <span className="privacy-kicker">OUR PROCESS</span>
              <h2 id="privacy-handling-title">
                A limited purpose. A clear lifecycle.
              </h2>
            </div>
            <ol className="privacy-process">
              {handling.map(({ number, label, detail, Icon }) => (
                <li key={number}>
                  <div className="privacy-process-marker">
                    <span>{number}</span>
                    <Icon size={20} aria-hidden="true" strokeWidth={1.7} />
                  </div>
                  <h3>{label}</h3>
                  <p>{detail}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="privacy-policy" aria-label="Privacy details">
            {policy.map(({ number, title: heading, paragraphs }) => (
              <section
                className="privacy-policy-row"
                aria-labelledby={`privacy-policy-${number}`}
                key={number}
              >
                <div className="privacy-policy-index" aria-hidden="true">
                  {number}
                  <span />
                </div>
                <h2 id={`privacy-policy-${number}`}>{heading}</h2>
                <div className="privacy-policy-copy">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside
            className="privacy-brand-note"
            aria-label="Software brand acknowledgements"
          >
            <CheckCheck size={20} aria-hidden="true" strokeWidth={1.7} />
            <div>
              <h2>Software names and trademarks</h2>
              <p>
                Bluebeam, PlanSwift, RSMeans (Gordian), AutoCAD (Autodesk), and
                Microsoft Project names, logos, and icons belong to their
                respective owners. Their appearance identifies tools we use, not
                sponsorship, endorsement, or affiliation.
              </p>
            </div>
          </aside>

          <footer className="privacy-contact">
            <div>
              <p className="privacy-kicker">CONTACT & REQUESTS</p>
              <h2>Have a privacy question?</h2>
              <p>Get in touch about a submission or your information.</p>
            </div>
            <a href="mailto:mf@usestimating.com?subject=Privacy%20request">
              <Mail size={18} aria-hidden="true" />
              mf@usestimating.com
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </footer>
        </div>
      </main>
    </PageShell>
  );
}
