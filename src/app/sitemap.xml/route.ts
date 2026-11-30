import { NextResponse } from 'next/server';
import { getPosts, getCategories } from '@/lib/db';
import { escapeXml } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');

  const { posts } = await getPosts({ limit: 1000, status: 'published' });
  const categories = await getCategories();

  const staticUrls = [
    '',
    '/blog',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/affiliate-disclosure'
  ];

  // Newest post date, used as an honest lastmod for static/category URLs
  // (they have no own updated date; the site last changed when a post did).
  const newestPostDate = posts[0]?.updated_at || posts[0]?.published_at || new Date().toISOString();
  const newestIso = new Date(newestPostDate).toISOString();
  // A post counts as "recently updated" (daily changefreq) for 7 days.
  const recentCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const lastModForCategory = (slug: string) => {
    const inCat = posts.filter((p: any) => p.category?.slug === slug);
    const latest = inCat[0]?.updated_at || inCat[0]?.published_at;
    return latest ? new Date(latest).toISOString() : newestIso;
  };

  // hreflang, self-referential (en + x-default): every URL on this site
  // exists only in English — the Bengali version is a block inside the
  // same URL, not a separate URL — so there is no 'bn' alternate to list.
  // The xmlns:xhtml declaration is used now (it was previously dead).
  const hreflang = (loc: string) =>
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(loc)}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}" />\n`;

  // NOTE: xmlns:news was dropped — the document never used news elements.
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  // Static Pages
  staticUrls.forEach((slug) => {
    const loc = siteUrl + slug;
    xml += `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${newestIso}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${slug === '' ? '1.0' : '0.8'}</priority>
${hreflang(loc)}  </url>
`;
  });

  // Categories
  categories.forEach((cat) => {
    const loc = `${siteUrl}/category/${cat.slug}`;
    xml += `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastModForCategory(cat.slug)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
${hreflang(loc)}  </url>
`;
  });

  // Posts
  posts.forEach((post) => {
    const postUrl = `${siteUrl}/blog/${post.slug}`;
    const lastMod = post.updated_at || post.published_at || new Date().toISOString();
    // Honest changefreq: daily only for posts updated in the last 7 days;
    // older posts change rarely, so weekly (the old blanket "daily" for
    // every post overstated how often untouched posts change).
    const changefreq = new Date(lastMod).getTime() >= recentCutoff ? 'daily' : 'weekly';
    xml += `  <url>
    <loc>${escapeXml(postUrl)}</loc>
    <lastmod>${new Date(lastMod).toISOString()}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>0.8</priority>
${hreflang(postUrl)}`;
    if (post.featured_image) {
      xml += `    <image:image>
      <image:loc>${escapeXml(post.featured_image)}</image:loc>
      <image:title><![CDATA[${post.title}]]></image:title>
    </image:image>
`;
    }
    xml += `  </url>
`;
  });

  xml += `</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59'
    }
  });
}
