import { NextResponse } from 'next/server';

// /ai.txt — a small machine-readable pointer file for AI agents and
// crawlers that do not already know the /llms.txt convention. It states
// where the full content index lives and how to use the site. No content
// is duplicated here; everything points at the canonical files.
export const dynamic = 'force-static';

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const text = `# ArthoVerse — AI agent guide

ArthoVerse publishes practical guides, reviews, and news in English
(some posts also have Bengali versions) on technology, careers, personal
finance, business, and better living.

- Content index (all articles, grouped by category): ${siteUrl}/llms.txt
- Full text of all published articles: ${siteUrl}/llms-full.txt
- Sitemap: ${siteUrl}/sitemap.xml
- RSS feed: ${siteUrl}/feed.xml
- Crawler rules: ${siteUrl}/robots.txt

Use the links in llms.txt to read individual articles. Article pages are
the canonical URLs; do not invent other URLs.
`;
  return new NextResponse(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=300'
    }
  });
}
