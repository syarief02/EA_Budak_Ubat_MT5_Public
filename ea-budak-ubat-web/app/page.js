import HomeView from "./HomeView";
import { getCatalog } from "@/lib/productCatalog";
import { PRODUCT_TYPES, getProductTypeKey } from "@/lib/productTypes";

// The home page is rendered on the server from the product catalog (the live `mql_products` table, or the
// fallback list), so the "Expert Advisors" stat and the product counts follow the catalog instead of being
// typed by hand. It is rebuilt every hour, like the product pages, so a newly published product shows up
// without a deploy. The page itself is the client component in HomeView.js.
export const revalidate = 3600;

const LATEST_COUNT = 3;

export default async function Home() {
  const products = (await getCatalog()).filter((p) => p.active !== false);

  const typeCounts = Object.fromEntries(PRODUCT_TYPES.map((t) => [t.key, 0]));
  for (const p of products) typeCounts[getProductTypeKey(p)] += 1;

  // Newest MQL5 Market products (the daily pipeline), newest first. Our own EAs have their own pages and are
  // listed in the product suite above them. Only the fields the cards use are sent to the browser.
  const latest = products
    .filter((p) => p.is_mql5 && !p.has_page && p.market_url)
    .sort((a, b) => (b.display_order || 0) - (a.display_order || 0))
    .slice(0, LATEST_COUNT)
    .map(({ slug, name, icon, tagline, platforms, price, product_type, category, has_page }) => ({
      slug, name, icon, tagline, platforms, price, product_type, category, has_page,
    }));

  const ownEaCount = products.filter((p) => p.has_page && getProductTypeKey(p) === "expert-advisor").length;

  return (
    <HomeView
      catalog={{
        productCount: products.length,
        typeCounts,
        eaCount: typeCounts["expert-advisor"],
        marketEaCount: typeCounts["expert-advisor"] - ownEaCount,
        latest,
      }}
    />
  );
}
