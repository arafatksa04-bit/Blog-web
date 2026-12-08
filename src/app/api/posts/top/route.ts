import { NextRequest, NextResponse } from 'next/server';
import { getTopPosts, getTotalViews } from '@/lib/db';

// GET /api/posts/top?limit=5 — most-read published posts (real views only).
// GET /api/posts/top?limit=5&total=true — also include the site total.
// Public, no auth. Used by the homepage "Most Read" client fetch fallback
// and by the 08:00 Asia/Riyadh traffic report (server-side fetch).
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '5', 10) || 5, 1), 20);
    const posts = await getTopPosts(limit);
    const out: any = {
      success: true,
      posts: posts.map((p) => ({
        slug: p.slug, title: p.title, view_count: p.view_count,
        category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
        published_at: p.published_at, featured_image: p.featured_image,
      })),
    };
    if (searchParams.get('total') === 'true') out.total_views = await getTotalViews();
    return NextResponse.json(out, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch (e: any) {
    console.error('GET /api/posts/top failed:', e);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
