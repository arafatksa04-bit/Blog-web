import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/db';
import { escapeXml } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// RSS 2.0 feed — gives readers, aggregators and AI crawlers a standard
// way to follow new articles. Linked from the site footer and advertised
// via <link rel="alternate" type="application/rss+xml"> in the layout.
// Covers ALL published posts (limit 1000, same as sitemap/llms); the old
// limit of 100 hid every post older than ~28 Nov 2026 from subscribers.
export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const { posts } = await getPosts({ limit: 1000, status: 'published' });

  const newest = posts[0];
  const lastBuildDate = newest?.updated_at || newest?.published_at
    ? new Date(newest.updated_at || newest.published_at).toUTCString()
    : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const pubDate = post.published_at ? new Date(post.published_at).toUTCString() : '';
      const link = `${siteUrl}/blog/${post.slug}`;
      const category = post.category?.name ? `\n    <category>${escapeXml(post.category.name)}</category>` : '';
      const creator = post.author_name ? `\n    <dc:creator>${escapeXml(post.author_name)}</dc:creator>` : '';
      return `  <item>
    <title>${escapeXml(post.title)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${pubDate}</pubDate>
    <description>${escapeXml(post.excerpt || '')}</description>${category}${creator}
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>ArthoVerse</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Practical guides on technology, careers, personal finance, business, and better living.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=300'
    }
  });
}
