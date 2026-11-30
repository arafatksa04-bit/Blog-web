// llms-full.txt — full plain-text of ALL published posts
// (each capped at 12,000 chars, marked when truncated).
import { NextResponse } from 'next/server';
import { getPosts, getCategories } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
const plain = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const MAX_CHARS = 12000;

export async function GET() {
  const site = base();
  const [{ posts }, categories] = await Promise.all([getPosts({ limit: 1000, status: 'published' }), getCategories()]);
  const lines = [
    '# ArthoVerse — full article index',
    '',
    '> Practical guides on technology, careers, personal finance, business, and better living.',
    '',
    `Base URL: ${site}/`,
    '',
    `This file contains the full text of all ${posts.length} published ArthoVerse articles, newest first. Each article is capped at ${MAX_CHARS.toLocaleString()} characters; any capped article is marked as truncated.`,
    '',
    '## Categories',
    ...categories.map((c: any) => `- [${c.name}](${site}/category/${c.slug})`),
    '',
    '## All articles',
  ];
  for (const post of posts) {
    const text = plain(post.content);
    const truncated = text.length > MAX_CHARS;
    lines.push('', `### ${post.title}`, '', `URL: ${site}/blog/${post.slug}`, '', text.slice(0, MAX_CHARS));
    if (truncated) lines.push('', '[…truncated at 12,000 characters — see the article page for the rest]');
  }
  lines.push('');
  return new NextResponse(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=300' } });
}
