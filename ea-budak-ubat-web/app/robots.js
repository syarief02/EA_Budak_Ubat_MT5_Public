export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // /go/<broker> only redirects to partner sign-up links (next.config.mjs)
      disallow: ['/api/', '/go/'],
    },
    sitemap: 'https://eabudakubat.com/sitemap.xml',
  };
}
