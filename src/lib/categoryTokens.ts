// Category colour tokens — the single source of truth for mapping a
// category slug to a brand colour (docs/design-tokens.md).
//
// Why a map, not the DB value: `category.color` comes from Supabase/seed
// data and carries arbitrary hues (cyan #06b6d4, pink #ec4899, orange
// #f97316, emerald #10b981, yellow #eab308, violet #8b5cf6, teal #14b8a6 —
// 7 off-brand hues found live, F-07). Rendering `cat.color` bypasses the
// design tokens entirely. This map re-points every slug to a brand token
// (blue default, money green for earnings categories, affiliate amber for
// affiliate categories); unknown slugs fall back to brand blue.
//
// Class strings are written out literally (not built by concatenation) so
// Tailwind's content scanner picks up `bg-money`, `bg-affiliate` and
// `bg-brand-600` at build time.
export const CATEGORY_DOT_CLASS: Record<string, string> = {
  // Money / earnings categories → Money Green #059669.
  'make-money-online': 'bg-money',
  'online-income': 'bg-money',
  'personal-finance': 'bg-money',
  'business-side-hustles': 'bg-money',
  // Affiliate / deals category → Affiliate Amber #D97706.
  'affiliate-marketing': 'bg-affiliate',
};

export function categoryDotClass(slug: string): string {
  return CATEGORY_DOT_CLASS[slug] ?? 'bg-brand-600';
}
