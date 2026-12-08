import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isProduction ? "" : " 'unsafe-eval'"}`,
  "frame-src 'self' https://challenges.cloudflare.com",
  `connect-src 'self' https://*.supabase.co${
    isProduction
      ? ""
      : " ws://localhost:* http://localhost:* ws://127.0.0.1:* http://127.0.0.1:*"
  }`,
  "worker-src 'self' blob:",
  ...(isProduction ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    qualities: [70, 75, 80, 82, 85],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
        ],
      },
      // Scope HSTS to the actual public website. Do not opt unrelated client
      // subdomains into HSTS or preloading without a separate HTTPS audit.
      ...(isProduction
        ? ["usestimating.com", "www.usestimating.com"].map((host) => ({
            source: "/:path*",
            has: [
              { type: "host" as const, value: host.replaceAll(".", "\\.") },
            ],
            headers: [
              { key: "Strict-Transport-Security", value: "max-age=31536000" },
            ],
          }))
        : []),
    ];
  },
  async redirects() {
    return [
      {
        source: "/request-a-quote",
        destination: "/request-quote",
        permanent: true,
      },
      {
        source: "/request-a-quote.html",
        destination: "/request-quote",
        permanent: true,
      },
      {
        source: "/images/trades-v11/:path*",
        destination: "/images/trades/:path*",
        permanent: true,
      },
      {
        source: "/images/trades-v12/:path*",
        destination: "/images/trades/:path*",
        permanent: true,
      },
      {
        source: "/images/trades-v12-1/:path*",
        destination: "/images/trades/:path*",
        permanent: true,
      },
      {
        source: "/brand-logos/planswift-current.webp",
        destination: "/brand-logos/planswift.webp",
        permanent: true,
      },
      {
        source: "/visuals/trade-blueprint-engineering-v7.webp",
        destination: "/visuals/trade-directory-blueprint.webp",
        permanent: true,
      },
      { source: "/index.html", destination: "/", permanent: true },
      // Exact URLs verified on the previous PHP website; never wildcard-redirect unknown pages.
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/about.php", destination: "/about", permanent: true },
      { source: "/contact.php", destination: "/contact", permanent: true },
      { source: "/privacy.php", destination: "/privacy", permanent: true },
      {
        source: "/constructioncostestiomation.php",
        destination: "/services/construction-cost-estimating",
        permanent: true,
      },
      {
        source: "/quantitytakeoff.php",
        destination: "/services/quantity-takeoff",
        permanent: true,
      },
      {
        source: "/scheduling.php",
        destination: "/services/construction-scheduling",
        permanent: true,
      },
      {
        source: "/planning.php",
        destination: "/services/construction-planning",
        permanent: true,
      },
      {
        source: "/planing.php",
        destination: "/services/construction-planning",
        permanent: true,
      },
      {
        source: "/worksample.php",
        destination: "/work-samples",
        permanent: true,
      },
      {
        source: "/testimonials.php",
        destination: "/testimonials",
        permanent: true,
      },
      {
        source: "/estimatingfee.php",
        destination: "/request-quote",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;