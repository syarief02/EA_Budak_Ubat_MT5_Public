import BrokersView from "../BrokersView";
import { PARTNER_BROKERS } from "@/lib/partnerBrokers";

// /brokers for visitors from Indonesia: proxy.js rewrites /brokers here when Vercel's
// x-vercel-ip-country header is "ID", so the address bar still shows /brokers.
// FBS is left out of the cards, the license form and the banner strip (owner's request, 2 Dec 2026).
const HIDDEN_BROKERS = ["FBS"];

export const metadata = {
  description: `Compare our ${PARTNER_BROKERS.length - HIDDEN_BROKERS.length} partner brokers for MT4 and MT5. Open and fund a live account with any of them (minimum $100 deposit) and your account is whitelisted for EA Budak Ubat permanently, with no license fee.`,
  // Same page as /brokers, so search engines should only index /brokers.
  alternates: { canonical: "/brokers" },
};

export default function IndonesiaBrokersPage() {
  return <BrokersView hide={HIDDEN_BROKERS} />;
}
