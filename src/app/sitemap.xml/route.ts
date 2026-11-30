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

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  // Static Pages
  staticUrls.forEach((slug) => {
    xml += `  <url>
    <loc>${escapeXml(siteUrl + slug)}</loc>
    <changefreq>daily</changefreq>
    <priority>${slug === '' ? '1.0' : '0.8'}</priority>
  </url>
`;
  });

  // Categories
  categories.forEach((cat) => {
    xml += `  <url>
    <loc>${escapeXml(siteUrl)}/category/${escapeXml(cat.slug)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
`;
  });

  // Posts
  posts.forEach((post) => {
    const postUrl = `${siteUrl}/blog/${post.slug}`;
    const lastMod = post.updated_at || post.published_at || new Date().toISOString();
    xml += `  <url>
    <loc>${escapeXml(postUrl)}</loc>
    <lastmod>${new Date(lastMod).toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
`;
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
