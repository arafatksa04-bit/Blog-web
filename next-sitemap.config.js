/**
 * Configuration reference for next-sitemap. This project intentionally keeps
 * sitemap generation in src/app/sitemap.xml/route.ts so every request can use
 * the live Supabase post/category records (static build-time generation cannot).
 */
module.exports = {
  siteUrl: 'https://arthoverse.vercel.app',
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  changefreq: 'daily',
  sitemapSize: 5000,
  robotsTxtOptions: { policies: [{ userAgent: '*', allow: '/' }] }
};
