'use client';

import { useEffect } from 'react';
import { formatViewsLabel } from './ViewTracker';

/**
 * After a list page renders, fetch fresh counts for every visible card and
 * update the <span data-view-slug="…"> inside each card. Cards render their
 * server count first (or "—"), so there is no layout shift — only the number
 * text changes. No-ops when the page has no cards or the fetch fails.
 */
export default function ViewCountsBatch() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-view-slug]'));
    if (nodes.length === 0) return;
    const slugs = [...new Set(nodes.map((n) => n.dataset.viewSlug!).filter(Boolean))];
    if (slugs.length === 0) return;
    let cancelled = false;
    fetch(`/api/posts/views?slugs=${slugs.map(encodeURIComponent).join(',')}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled || !j?.success) return;
        for (const n of nodes) {
          const slug = n.dataset.viewSlug!;
          const v = j.views?.[slug];
          // Full label ("1.2k views" / "1 view" / "—") to match the
          // server-rendered card text exactly.
          n.textContent = formatViewsLabel(typeof v === 'number' ? v : null);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return null;
}
