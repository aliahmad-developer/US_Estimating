import "./globals.css";
import "@/styles/base/site-navigation.css";
import "@/styles/base/breadcrumb-alignment.css";
import "@/styles/base/directory-hero-refinement.css";
import "@/styles/base/inner-page-typography.css";
import "@/styles/base/breadcrumb-typography.css";
import "@/styles/base/site-shell.css";
import type { Metadata } from "next";
import { socialImage, socialPageUrl } from "@/lib/seo";
import type { ReactNode } from "react";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";

const description =
  "Construction cost estimating, material takeoffs, scheduling, and project planning support for construction professionals.";

export const metadata: Metadata = {
  metadataBase: new URL("https://usestimating.com"),
  applicationName: "US Estimating",
  title: {
    default: "Construction Estimating & Quantity Takeoffs | US Estimating",
    template: "%s | US Estimating",
  },
  description,
  keywords: [
    "construction estimating",
    "quantity takeoffs",
    "construction cost estimates",
    "material takeoffs",
    "construction scheduling",
  ],
  creator: "US Estimating",
  publisher: "US Estimating",
  category: "Construction services",
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Construction Estimating & Quantity Takeoffs | US Estimating",
    description,
    url: socialPageUrl("/"),
    siteName: "US Estimating",
    type: "website",
    locale: "en_US",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Construction Estimating & Quantity Takeoffs | US Estimating",
    description,
    images: [{ url: socialImage.url, alt: socialImage.alt }],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://usestimating.com/#business",
  name: "US Estimating",
  url: "https://usestimating.com",
  logo: "https://usestimating.com/brand/logo-email-v1.png",
  image: socialImage.url,
  email: "mf@usestimating.com",
  telephone: "+1-718-717-8306",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Valley Stream",
    addressRegion: "NY",
    addressCountry: "US",
  },
  sameAs: ["https://x.com/UsEstimating"],
  knowsAbout: [
    "Construction cost estimating",
    "Quantity takeoffs",
    "Construction scheduling",
    "Project planning",
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="site-body">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip-to-content" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <div className="site-route-content">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
