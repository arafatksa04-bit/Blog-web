import { NextResponse } from 'next/server';
import { getPosts, getCategories } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
const plain = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export async function GET() {
  const site = base();
  const [{ posts }, categories] = await Promise.all([getPosts({ limit: 1000, status: 'published' }), getCategories()]);
  const lines = ['# ArthoVerse — full article index', '', '> Practical guides on technology, careers, personal finance, business, and better living.', '', '## Categories', ...categories.map((c: any) => `- [${c.name}](${site}/category/${c.slug})`), '', '## Selected full articles'];
  for (const post of posts.slice(0, 20)) {
    lines.push('', `### ${post.title}`, '', `URL: ${site}/blog/${post.slug}`, '', plain(post.content).slice(0, 12000));
  }
  return new NextResponse(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=300' } });
}
