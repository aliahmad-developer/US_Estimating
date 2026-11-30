import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isIndexablePage, SITE_URL } from "./lib/seo-policy";

const canonicalHost = new URL(SITE_URL).hostname;

/** Page-level canonicalization and indexing only. API authentication lives in handlers. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = (request.headers.get("host") ?? "").trim().toLowerCase();
  const hostname = host.replace(/:\d+$/, "");
  const production = process.env.NODE_ENV === "production";

  // Use a fixed, trusted origin, never a request-supplied redirect destination.
  if (production && hostname === `www.${canonicalHost}` &&
      (request.method === "GET" || request.method === "HEAD")) {
    const target = new URL(SITE_URL);
    target.pathname = pathname;
    target.search = search;
    return NextResponse.redirect(target, 308);
  }

  const response = NextResponse.next();
  const publicRelease = production &&
    process.env.SITE_INDEXING_ENABLED === "true" &&
    hostname === canonicalHost;

  // next start also uses NODE_ENV=production on localhost/preview. Never use
  // NODE_ENV alone as permission to index. Route-level opt-outs remain intact.
  if (!publicRelease || !isIndexablePage(pathname)) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}

// Keep uploads, signed webhooks, worker calls, framework assets and public
// file resources outside this page-only proxy. Match segment boundaries too.
export const config = {
  matcher: ["/((?!api(?:/|$)|_next(?:/|$)|.*\\..*).*)"],
};
