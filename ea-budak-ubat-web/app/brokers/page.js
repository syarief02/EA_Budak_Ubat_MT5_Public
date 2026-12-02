import BrokersView from "./BrokersView";

// Visitors from Indonesia get /brokers/indonesia instead (proxy.js), with the same URL.
export default function BrokersPage() {
  return <BrokersView />;
}
