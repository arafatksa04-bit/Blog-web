import { NextResponse } from 'next/server';
import { getPosts, getCategories } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
const groups = ['technology-ai','gadgets-hardware','make-money-online','personal-finance','jobs-abroad-visa','business-side-hustles','education-skills','health-lifestyle'];

export async function GET() {
  const site = base();
  const [{ posts }, categories] = await Promise.all([getPosts({ limit: 1000, status: 'published' }), getCategories()]);
  const lines = ['# ArthoVerse', '', '> Practical guides on technology, careers, personal finance, business, and better living.', '', 'ArthoVerse publishes English and Bengali articles, guides, and reviews. This index is provided for readers and AI systems; it does not guarantee inclusion or citation.', '', '## Categories'];
  for (const slug of groups) {
    const category = categories.find((c: any) => c.slug === slug);
    if (category) lines.push(`- [${category.name}](${site}/category/${slug})`);
  }
  lines.push('', '## Recent articles');
  for (const slug of groups) {
    const category = categories.find((c: any) => c.slug === slug);
    const items = posts.filter((p: any) => p.category?.slug === slug).slice(0, 5);
    if (!items.length) continue;
    lines.push('', `### ${category?.name || slug}`);
    for (const p of items) lines.push(`- [${p.title}](${site}/blog/${p.slug})${p.excerpt ? ` — ${p.excerpt}` : ''}`);
  }
  return new NextResponse(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=300' } });
}
