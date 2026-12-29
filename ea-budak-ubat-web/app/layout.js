import "./globals.css";
import { Suspense } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import FacebookPixel from "@/app/components/FacebookPixel";
import FluidCanvas from "@/app/components/FluidCanvas";
import LiquidGlassEffects from "@/app/components/LiquidGlassEffects";
import CommandTerminal from "@/app/components/CommandTerminal";
import RevealOnScroll from "@/app/components/RevealOnScroll";
import { HIDDEN_BROKERS_COOKIE } from "@/lib/brokerRestrictions";

// Copies proxy.js's cookie to <html data-hide-brokers> before the first paint, so globals.css can hide brokers we
// may not promote in the visitor's country (lib/brokerRestrictions.js) before any component has run.
const HIDDEN_BROKERS_SCRIPT = `try{var m=document.cookie.match(/(?:^|;\\s*)${HIDDEN_BROKERS_COOKIE}=([^;]*)/);if(m&&m[1])document.documentElement.setAttribute("data-hide-brokers",decodeURIComponent(m[1]).split(",").join(" "))}catch(e){}`;

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains" });

export const metadata = {
  metadataBase: new URL("https://eabudakubat.com"),
  title: {
    default: "EA Budak Ubat | Trading Tools & Expert Advisors for MetaTrader",
    template: "%s | EA Budak Ubat",
  },
  description: "Professional-grade Expert Advisors and AI-powered trading systems for MetaTrader 4 & 5. EA Budak Ubat grid martingale, GoldMind AI signal trading, and 6 specialized algorithmic systems.",
  keywords: "EA, Expert Advisor, MetaTrader, MT4, MT5, grid trading, martingale, forex, automated trading, AI trading, XAUUSD, gold, ChatGPT, algorithmic trading, forex EA",
  authors: [{ name: "Syarief Azman", url: "https://github.com/syarief02" }],
  creator: "Syarief Azman",
  publisher: "EA Budak Ubat",
  openGraph: {
    title: "EA Budak Ubat | Trading Tools & Expert Advisors for MetaTrader",
    description: "Professional Expert Advisors & AI Trading Systems for MetaTrader 4 & 5",
    // "./" resolves to each page's own path
    url: "./",
    siteName: "EA Budak Ubat",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@SyariefAzman",
    site: "@SyariefAzman",
  },
  alternates: {
    // "./" resolves to each page's own path; an absolute URL here made every page canonicalise to the homepage
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: HIDDEN_BROKERS_SCRIPT may add data-hide-brokers to <html> before React hydrates.
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script id="hidden-brokers" dangerouslySetInnerHTML={{ __html: HIDDEN_BROKERS_SCRIPT }} />
        <script
          id="fb-pixel"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '2242456612962821');
            `,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2242456612962821&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "EA Budak Ubat",
              url: "https://eabudakubat.com",
              logo: "https://eabudakubat.com/icon.png",
              description: "Professional Expert Advisors & AI Trading Systems for MetaTrader 4 & 5 by Syarief Azman",
              founder: {
                "@type": "Person",
                name: "Syarief Azman",
                url: "https://github.com/syarief02",
                jobTitle: "Algorithmic Trading Engineer & Quantitative Systems Architect",
              },
              sameAs: [
                "https://t.me/SyariefAzman",
                "https://t.me/EABudakUbat",
                "https://github.com/syarief02",
                "https://www.twitter.com/SyariefAzman",
                "https://www.mql5.com/en/users/syarief.azman/seller",
              ],
              contactPoint: {
                "@type": "ContactPoint",
                email: "support@eabudakubat.com",
                contactType: "customer support",
                url: "https://t.me/SyariefAzman",
              },
            }),
          }}
        />
      </head>
      <body>
        <FluidCanvas />
        <LiquidGlassEffects />
        <CommandTerminal />
        <RevealOnScroll />
        <Suspense fallback={null}>
          <FacebookPixel />
        </Suspense>
        <div className="relative-content-wrapper">
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  );
}

