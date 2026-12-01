// The Jekyll site's sitemap lived at /sitemap.xml, and search engines may still ask for it there.
// It points to the same file list as /sitemap-index.xml.
export function GET({ site }) {
  const body = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${new URL('/sitemap-0.xml', site).href}</loc></sitemap></sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
