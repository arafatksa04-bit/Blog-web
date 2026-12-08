import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { getClientIp, checkWriteRateLimit } from '@/lib/rateLimit';

const BOT_RE = /bot|crawl|spider|slurp|facebookexternal|twitterbot|linkedinbot|googlebot|bingbot|yandex|baidu|duckduckbot|ahrefs|semrush|petalbot|gptbot|claudebot|ccbot|applebot/i;

function viewerHash(req: NextRequest): string {
  const ip = getClientIp(req);
  const ua = req.headers.get('user-agent') || '';
  const salt = process.env.VIEW_DEDUPE_SALT || 'arthoverse-view-salt-change-me';
  return createHash('sha256').update(`${ip}|${ua}|${salt}`).digest('hex');
}

function isBot(req: NextRequest): boolean {
  const ua = req.headers.get('user-agent') || '';
  return ua === '' || BOT_RE.test(ua);
}

// POST /api/posts/[id]/view — record one deduped view, return the new total.
// (Route param is named `id` to match the existing /api/posts/[id] segment —
// Next.js forbids two different dynamic names at the same path level. The
// value is the post SLUG, resolved by the increment_post_view RPC.)
// Body: {} (no body needed). No auth: this is the public counting endpoint,
// protected by rate limiting + the 24 h server-side dedupe + the RPC.
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const slug = decodeURIComponent(params.id || '').trim();
    if (!slug) {
      return NextResponse.json({ success: false, error: 'slug required' }, { status: 400 });
    }
    if (isBot(req)) {
      // Bots never count. Return success with no count so crawlers can't
      // probe totals, and so the client tracker treats it as "done".
      return NextResponse.json({ success: true, counted: false, bot: true });
    }
    const ip = getClientIp(req);
    const rate = checkWriteRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too Many Requests' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds || 60) } }
      );
    }
    if (!isSupabaseConfigured || !supabaseAdmin) {
      return NextResponse.json({ success: false, error: 'View counting unavailable' }, { status: 503 });
    }
    const { data, error } = await supabaseAdmin.rpc('increment_post_view', {
      p_slug: slug,
      p_viewer_hash: viewerHash(req),
    });
    if (error) {
      // Unknown slug raises 'post not found' inside the RPC.
      const status = /not found/i.test(error.message) ? 404 : 500;
      return NextResponse.json({ success: false, error: error.message }, { status });
    }
    const row = Array.isArray(data) ? data[0] : data;
    // Do NOT revalidatePath() here: a view must not bust the ISR cache
    // (that would re-render every post page on every view). The client
    // updates the displayed number from this response instead.
    return NextResponse.json({
      success: true,
      slug,
      view_count: row?.view_count ?? null,
      counted: row?.counted ?? false,
    });
  } catch (e: any) {
    console.error('POST /api/posts/[id]/view failed:', e);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
