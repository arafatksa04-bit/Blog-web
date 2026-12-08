import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

// GET /api/posts/views?slugs=a,b,c  — fresh counts for a list page's cards.
// Public, no auth. Caps at 50 slugs per call. Returns { views: { slug: count } }.
// Slugs with no row / no views are omitted — the client renders "—" for them.
export async function GET(req: NextRequest) {
  try {
    const slugs = (new URL(req.url).searchParams.get('slugs') || '')
      .split(',').map((s) => decodeURIComponent(s.trim())).filter(Boolean).slice(0, 50);
    if (slugs.length === 0) {
      return NextResponse.json({ success: true, views: {} });
    }
    if (!isSupabaseConfigured || !supabaseAdmin) {
      return NextResponse.json({ success: true, views: {} });
    }
    const { data, error } = await supabaseAdmin
      .from('posts')
      .select('slug, view_count')
      .in('slug', slugs)
      .eq('status', 'published');
    if (error) throw error;
    const views: Record<string, number> = {};
    for (const row of data ?? []) views[row.slug] = row.view_count || 0;
    return NextResponse.json(
      { success: true, views },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (e: any) {
    console.error('GET /api/posts/views failed:', e);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
