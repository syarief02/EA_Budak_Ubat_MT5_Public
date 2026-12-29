// Partner brokers we may not promote to visitors from some countries, under the broker's own partner rules.
// proxy.js reads the visitor's country (Vercel's x-vercel-ip-country) and keeps that country's list in the
// HIDDEN_BROKERS_COOKIE cookie. The root layout copies the cookie to <html data-hide-brokers> before the first
// paint, globals.css then hides those brokers' cards and links, and the client components drop them from their
// lists (lib/useHiddenBrokers.js).
// When you add a country, also add it to the matcher in proxy.js (Next.js only accepts literals there), and give
// a newly hidden broker its own rule next to the FBS one in globals.css.
export const HIDDEN_BROKERS_COOKIE = "hide_brokers";

export const HIDDEN_BROKERS_BY_COUNTRY = {
  // Owner's request: /brokers only from 2 Dec 2026, every page from 29 Dec 2026.
  ID: ["FBS"],
  // FBS Partners, 29 Dec 2026: no paid ads, social media posts or referral links targeting South Africa.
  ZA: ["FBS"],
};
