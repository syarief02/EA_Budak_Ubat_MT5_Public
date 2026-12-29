/** @type {import('next').NextConfig} */
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://connect.facebook.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' data: blob: https: https://*.supabase.co https://img.youtube.com https://connect.facebook.net https://www.facebook.com;
  font-src 'self' data: https://fonts.gstatic.com;
  connect-src 'self' https://*.supabase.co wss://*.supabase.co https://va.vercel-scripts.com https://vitals.vercel-insights.com https://connect.facebook.net https://www.facebook.com;
  frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;
  media-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
`.replace(/\s{2,}/g, ' ').trim();

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: cspHeader,
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
];

// Partner links that ad blockers hide. Brave Shields and EasyList-based blockers hide every
// <a href="https://clicks.pipaffiliates.com/..."> (XM's affiliate tracker), which emptied the XM ad banner and hid
// its "Open an account" buttons (found 29 Dec 2026). The site links to /go/<broker> on our own domain instead, and
// this redirects to the real partner link. The broker entries in lib/ (partnerBrokers.js, authorizedAccounts.js,
// adsData.js) use the /go/ path; the real link lives only here.
const GO_LINKS = {
  xm: 'https://clicks.pipaffiliates.com/c?m=150422&c=862266',
};

const nextConfig = {
  async redirects() {
    return [
      // The /reel promo storyboard page was retired in Nov 2026; send old links to the home page.
      { source: '/reel', destination: '/', permanent: true },
      // Temporary (307), so a changed partner link takes effect at once and isn't cached by browsers.
      ...Object.entries(GO_LINKS).map(([slug, url]) => ({ source: `/go/${slug}`, destination: url, permanent: false })),
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

