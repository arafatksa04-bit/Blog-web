'use client';

import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';

const BOT_RE = /bot|crawl|spider|slurp|facebookexternal|twitterbot|linkedinbot|googlebot|bingbot|gptbot|claudebot/i;

/** Compact display: 999 -> "999", 1200 -> "1.2k", 2500000 -> "2.5M". Empty -> "—". */
export function formatViews(n: number | null | undefined): string {
  if (n == null || n <= 0) return '—';
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}

/** Full label for a card slot: "1.2k views", "1 view", or "—" when no views yet. */
export function formatViewsLabel(n: number | null | undefined): string {
  if (n == null || n <= 0) return '—';
  return `${formatViews(n)} ${n === 1 ? 'view' : 'views'}`;
}

/** Small Eye + count readout. Use everywhere a count is shown (cards, post page). */
export function ViewCount({ count, className = '' }: { count?: number | null; className?: string }) {
  const label = count != null && count > 0
    ? `${formatViews(count)} ${count === 1 ? 'view' : 'views'}`
    : '—';
  return (
    <span className={`flex items-center gap-1 ${className}`} aria-label={`Views: ${label}`}>
      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

/**
 * Mount on /blog/[slug]. Records one deduped view per browser session and
 * shows the fresh total. Does nothing for bots, headless browsers, or
 * repeat views in the same session.
 */
export default function ViewTracker({ slug, initialCount }: { slug: string; initialCount?: number | null }) {
  const [count, setCount] = useState<number | null>(initialCount ?? null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (BOT_RE.test(navigator.userAgent) || (navigator as any).webdriver) return;
    const key = `av-viewed:${slug}`;
    if (sessionStorage.getItem(key)) return; // already counted this session
    sessionStorage.setItem(key, '1');
    let cancelled = false;
    fetch(`/api/posts/${encodeURIComponent(slug)}/view`, { method: 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!cancelled && j?.success && typeof j.view_count === 'number') setCount(j.view_count); })
      .catch(() => { /* counting must never break the page */ });
    return () => { cancelled = true; };
  }, [slug]);

  return <ViewCount count={count} />;
}
