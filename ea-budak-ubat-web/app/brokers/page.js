import BrokersView from "./BrokersView";

// Visitors from Indonesia and South Africa get /brokers/no-fbs instead (proxy.js), with the same URL.
export default function BrokersPage() {
  return <BrokersView />;
}
