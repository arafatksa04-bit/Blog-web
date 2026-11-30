// Shared SEO helpers — single source of truth for title/URL hygiene.
// The layout title template appends "| ArthoVerse" once, so every title
// produced here must NOT already carry a brand suffix (stored seo_title
// values may still end in "| ProTechPulse" or "| ArthoVerse").

/** Strip trailing brand suffixes ("| ProTechPulse", "| ArthoVerse") from a title. */
export function cleanSeoTitle(raw: string | undefined | null): string {
  let t = (raw || '').trim();
  // Loop: a value may carry both ("... | ProTechPulse | ArthoVerse").
  for (let i = 0; i < 3 && /\|\s*(ProTechPulse|ArthoVerse)\s*$/i.test(t); i++) {
    t = t.replace(/\s*\|\s*(ProTechPulse|ArthoVerse)\s*$/i, '').trim();
  }
  return t;
}

/** Truncate a meta description to a sensible length, on a word boundary. */
export function truncateMeta(raw: string | undefined | null, max = 160): string {
  const s = (raw || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 3);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim() + '...';
}

/** Escape text for XML (sitemap, RSS). Raw "&" in URLs breaks XML parsing. */
export function escapeXml(s: string | undefined | null): string {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Size an Unsplash image URL for its display slot.
 * Featured images are served full-size today; requesting the display width
 * cuts ~55% of the bytes (measured 30 Nov 2026: 161/256 KB -> 74/114 KB).
 * Non-Unsplash URLs are returned unchanged.
 */
export function optimizedImageUrl(src: string | undefined | null, width = 800): string {
  if (!src) return '';
  if (!src.includes('images.unsplash.com')) return src;
  try {
    const u = new URL(src);
    u.searchParams.set('auto', 'format');
    u.searchParams.set('fit', 'crop');
    u.searchParams.set('w', String(width));
    u.searchParams.set('q', '80');
    return u.toString();
  } catch {
    return src;
  }
}

/** A GA4 / AdSense ID is real only if it is set, well-formed, and not a placeholder. */
export function isRealGaId(id: string | undefined | null): boolean {
  if (!id) return false;
  if (id === 'G-XXXXXXXXXX') return false;
  return /^G-[A-Z0-9]{6,}$/.test(id);
}

export function isRealAdsenseClientId(id: string | undefined | null): boolean {
  if (!id) return false;
  if (!id.startsWith('ca-pub-')) return false;
  if (id.includes('9876543210123456') || id.includes('0000000000000000')) return false;
  return true;
}
