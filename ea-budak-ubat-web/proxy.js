import { NextResponse } from "next/server";

// Next.js 16 Proxy (formerly middleware). It only runs on /brokers (see matcher).
// Visitors from Indonesia get the /brokers/indonesia version, which leaves out FBS; the address bar still shows /brokers.
// Vercel sets x-vercel-ip-country from the visitor's IP (ISO 3166-1 alpha-2) and overwrites any value a client sends.
// The site is served by Vercel directly (not proxied by Cloudflare), so this is the visitor's real country.
export function proxy(request) {
  if (request.headers.get("x-vercel-ip-country") === "ID") {
    return NextResponse.rewrite(new URL("/brokers/indonesia", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/brokers",
};
