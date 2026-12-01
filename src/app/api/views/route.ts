import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/db';

// GET /api/views — public, real view counts only (no invented numbers).
// Sums the per-post view_count that the post page increments in Supabase
// on every real render (getPostBySlug, incrementView). Returns the total
// across all published posts, the single most-viewed post, and the top 5.
// Counts restart honestly from the 1 Dec 2026 reset of the builder's
// inflated seed-post counts — see the traffic-report notes.
// NOTE: must stay dynamic — without this, Next.js statically caches the
// first response and the totals never update (verified 1 Dec 2026: the
// route served stale 466/143 after the flagship had already reached 144).
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { posts, total } = await getPosts({
      status: 'published',
      limit: 1000,
      offset: 0
    });

    const withViews = posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      view_count: p.view_count || 0
    }));

    const totalViews = withViews.reduce((sum, p) => sum + p.view_count, 0);
    const sorted = [...withViews].sort((a, b) => b.view_count - a.view_count);

    return NextResponse.json({
      success: true,
      total_views: totalViews,
      total_posts: total,
      max: sorted[0] || null,
      top: sorted.slice(0, 5)
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to load view counts' },
      { status: 500 }
    );
  }
}
