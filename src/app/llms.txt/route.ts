// llms.txt — lists ALL published posts per category, spec-compliant
// (": " link notes, "Base URL:" line, links to /llms-full.txt).
import { NextResponse } from 'next/server';
import { getPosts, getCategories } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
const clean = (s = '') => s.replace(/\s+/g, ' ').trim();
const escTitle = (t = '') => t.replace(/\[/g, '\\[').replace(/\]/g, '\\]');

export async function GET() {
  const site = base();
  const [{ posts }, categories] = await Promise.all([getPosts({ limit: 1000, status: 'published' }), getCategories()]);
  const ordered = [...categories].sort((a: any, b: any) => (a.order_index ?? 99) - (b.order_index ?? 99));

  const lines = [
    '# ArthoVerse',
    '',
    '> ArthoVerse publishes practical guides, reviews, and news in English (some posts also have Bengali versions) on technology, careers, personal finance, business, and better living.',
    '',
    `Base URL: ${site}/`,
    '',
    'How to use this file:',
    '',
    '- Start with the category list below, then follow the article links for the topic you need.',
    '- Each article link points to the article page. A plain-text version of every article is available in the full index linked at the bottom of this file.',
    '- Articles are dated 2026. Guides are evergreen; dated news items are filed under Business & Side Hustles and are time-sensitive — check the publication date on the article page before relying on them.',
    '',
    '## Categories',
    '',
  ];
  for (const c of ordered as any[]) {
    const n = posts.filter((p: any) => p.category?.slug === c.slug).length;
    lines.push(`- [${c.name}](${site}/category/${c.slug}): ${clean(c.description)} (${n} articles)`);
  }

  for (const c of ordered as any[]) {
    const items = posts.filter((p: any) => p.category?.slug === c.slug);
    if (!items.length) continue;
    lines.push('', `## ${c.name}`, '');
    if (c.description) lines.push(clean(c.description), '');
    for (const p of items) {
      const note = clean(p.excerpt);
      lines.push(`- [${escTitle(clean(p.title))}](${site}/blog/${p.slug})${note ? `: ${note}` : ''}`);
    }
  }

  lines.push(
    '',
    '## Full index',
    '',
    'Complete plain-text index of every article on the site, for agents that need full content instead of summaries.',
    '',
    `- [ArthoVerse full article index](${site}/llms-full.txt): Full text of all ${posts.length} published articles`,
    '',
  );

  return new NextResponse(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=300' } });
}
