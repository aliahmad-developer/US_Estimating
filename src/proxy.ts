import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isIndexablePage, SITE_URL } from "./lib/seo-policy";

/**
 * Host normalization and search-index boundary only.
 * Never use Proxy as the sole authorization check for private data.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // nextUrl can reflect the internal server address behind a reverse proxy.
  // The HTTP Host header is the public request host and is safe here because
  // it is compared only against the two exact hosts we recognize.
  const hostname = (request.headers.get("host") ?? request.nextUrl.hostname)
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "");
  const isLoopbackHost =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname === "[::1]";

  // Canonicalize www; preserve path and query string.
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    hostname === "www.usestimating.com"
  ) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.hostname = new URL(SITE_URL).hostname;
    target.port = "";
    return NextResponse.redirect(target, 308);
  }

  const response = NextResponse.next();

  // Only approved pages on the production canonical hostname are indexable.
  // Keep held-back pages crawlable to expose X-Robots-Tag to search engines.
  if (
    !isIndexablePage(pathname) ||
    (!isLoopbackHost &&
      (process.env.NODE_ENV !== "production" ||
        hostname !== new URL(SITE_URL).hostname))
  ) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
