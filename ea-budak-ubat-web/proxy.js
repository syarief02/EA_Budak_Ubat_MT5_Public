import { NextResponse } from "next/server";
import { HIDDEN_BROKERS_BY_COUNTRY, HIDDEN_BROKERS_COOKIE } from "./lib/brokerRestrictions";

// Next.js 16 Proxy (formerly middleware). Vercel sets x-vercel-ip-country from the visitor's IP (ISO 3166-1
// alpha-2) and overwrites any value a client sends. The site is served by Vercel directly (not proxied by
// Cloudflare), so this is the visitor's real country (or their VPN's).
//
// For a country in HIDDEN_BROKERS_BY_COUNTRY (Indonesia and South Africa: FBS, see lib/brokerRestrictions.js):
// 1. /brokers is served from /brokers/no-fbs while the address bar still shows /brokers, so FBS is not in the
//    page at all.
// 2. Every page: the hidden broker names go in a cookie, which the layout, globals.css and useHiddenBrokers turn
//    into "not shown". The cookie is removed once the visitor browses from a country without restrictions.
export function proxy(request) {
  const country = request.headers.get("x-vercel-ip-country");
  const hidden = country ? HIDDEN_BROKERS_BY_COUNTRY[country] : undefined;

  const response =
    request.nextUrl.pathname === "/brokers" && hidden?.includes("FBS")
      ? NextResponse.rewrite(new URL("/brokers/no-fbs", request.url))
      : NextResponse.next();

  const current = request.cookies.get(HIDDEN_BROKERS_COOKIE)?.value;
  if (hidden) {
    const value = hidden.join(",");
    if (current !== value) response.cookies.set(HIDDEN_BROKERS_COOKIE, value, { path: "/", sameSite: "lax" });
  } else if (country && current !== undefined) {
    // No country header means a local run: leave the cookie alone there, so it can be set by hand for testing.
    response.cookies.delete(HIDDEN_BROKERS_COOKIE);
  }
  return response;
}

// Next.js only accepts literals here. The sources match pages only: not /api, Next.js assets or files
// with an extension (images, videos, downloads). Vercel checks the conditions before running the proxy, so pages
// for everyone else are served as before. The country list must match HIDDEN_BROKERS_BY_COUNTRY, and the cookie
// name HIDDEN_BROKERS_COOKIE.
export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|.*\\..*).*)",
      has: [{ type: "header", key: "x-vercel-ip-country", value: "ID" }],
    },
    {
      source: "/((?!api|_next/static|_next/image|.*\\..*).*)",
      has: [{ type: "header", key: "x-vercel-ip-country", value: "ZA" }],
    },
    {
      source: "/((?!api|_next/static|_next/image|.*\\..*).*)",
      has: [{ type: "cookie", key: "hide_brokers" }],
    },
  ],
};
