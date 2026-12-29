import BrokersView from "../BrokersView";
import { PARTNER_BROKERS } from "@/lib/partnerBrokers";

// /brokers without FBS: proxy.js rewrites /brokers here for visitors from Indonesia (owner's request, 2 Dec 2026)
// and South Africa (FBS forbids promotion there, 29 Dec 2026), so the address bar still shows /brokers.
// FBS is left out of the cards, the license form, the banner strip and the footer.
const HIDDEN_BROKERS = ["FBS"];

export const metadata = {
  description: `Compare our ${PARTNER_BROKERS.length - HIDDEN_BROKERS.length} partner brokers for MT4 and MT5. Open and fund a live account with any of them (minimum $100 deposit) and your account is whitelisted for EA Budak Ubat permanently, with no license fee.`,
  // Same page as /brokers, so search engines should only index /brokers.
  alternates: { canonical: "/brokers" },
};

export default function BrokersWithoutFbsPage() {
  return <BrokersView hide={HIDDEN_BROKERS} />;
}
