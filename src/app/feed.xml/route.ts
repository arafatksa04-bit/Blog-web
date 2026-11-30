import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/db';
import { escapeXml } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// RSS 2.0 feed — gives readers, aggregators and AI crawlers a standard
// way to follow new articles. Linked from the site footer.
export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const { posts } = await getPosts({ limit: 100, status: 'published' });

  const items = posts
    .map((post) => {
      const pubDate = post.published_at ? new Date(post.published_at).toUTCString() : '';
      const link = `${siteUrl}/blog/${post.slug}`;
      return `  <item>
    <title>${escapeXml(post.title)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${pubDate}</pubDate>
    <description>${escapeXml(post.excerpt || '')}</description>
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>ArthoVerse</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Practical guides on technology, careers, personal finance, business, and better living.</description>
    <language>en</language>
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
