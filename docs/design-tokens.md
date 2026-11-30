# ArthoVerse Design Tokens

Single source of truth for the site's design system, codified 30 Nov 2026
(ui-ux-pro-max pass, Task 1 of `design-skills/superpowers/PLAN.md`).
Authority: `skills-work/brand-guidelines/BRAND.md` +
`skills-work/theme-factory/arthoverse-current.md`. Where this doc and the
skill's generated defaults disagree, the brand docs win — the skill's
generated palette (editorial black + pink `#EC4899`, Libre Bodoni / Public
Sans) was **not** adopted; only its system structure was.

## The system applied

**Editorial Grid / Magazine** (`editorial-grid-magazine`) from
nextlevelbuilder/ui-ux-pro-max-skill — the skill's own search ranked it
first for "news blog editorial magazine money": *"Best For: News sites,
blogs, magazines, editorial content, long-form articles, journalism,
publishing."* Tailwind-compatible, light + dark, low complexity, low
motion, accessibility requirements: contrast 4.5:1, keyboard operability,
visible focus, reduced-motion support. Its structural principles, as
applied here with ArthoVerse brand values instead of the skill's defaults:

- Asymmetric editorial grid, clear type hierarchy, section dividers,
  generous whitespace — the homepage feed + sidebar layout.
- One accent per viewport; high-contrast text; no decoration for its own
  sake. Motion is subtle-to-none (HeroField canvas is drawn once, never
  animated, hidden under `prefers-reduced-motion`).
- Secondary confirmation from the skill's product search: News/Media
  Platform → "Minimalism & Swiss Style + Flat Design"; Magazine/Blog →
  "Swiss Modernism 2.0". Both agree with the editorial-grid pick on
  clean, grid-based, high-contrast, single-accent treatment.

## Colour tokens (`tailwind.config.js`)

| Token | Value | Role |
|---|---|---|
| `brand.500` | `#3b82f6` | Brand blue, light variant (links on dark, accents) |
| `brand.600` | `#2563eb` | **Artho Blue** — primary: links, buttons, active nav, logo mark |
| `brand.700–950` | `#1d4ed8` … `#172554` | Brand blue scale (hover / deep states) |
| `ink` | `#0B1220` | Dark surfaces (hero, footer, dark page background). Never pure black |
| `paper` | `#F8FAFC` | Light page background |
| `money` | `#059669` | **Money Green** — make-money / earnings categories and content only |
| `trending` | `#E11D48` | **Trending Rose** — trending / hot markers only |
| `affiliate` | `#D97706` | **Affiliate Amber** — affiliate / deals labels only |
| `slate-900` | `#0F172A` | Headings (text token, via Tailwind slate) |
| `slate-700` | `#334155` | Body text |
| `slate-500` | `#64748B` | Muted text — the **lightest small text allowed in light mode** (4.76:1 on white, 4.55:1 on Paper; WCAG AA) |
| `slate-200` | `#E2E8F0` | Light-mode lines/borders |
| `slate-800` | `#1E293B` | Dark-mode lines/borders |

### The `accent` ruling

The old `accent` orange scale (`500: #f97316`, `600: #ea580c`,
`700: #c2410c`) is **removed** from `tailwind.config.js`. It matched no
brand colour (brand amber is `#D97706`, now the `affiliate` token) and
grep confirmed zero `accent-*` uses in `src/`, so nothing needed
re-pointing. Any future orange must be `affiliate` `#D97706` or it does
not ship.

### One accent per viewport

Blue = brand, green = money, rose = trending, amber = affiliate. Never
show all four in one viewport. The homepage hero previously showed four
accents at once (emerald / pink / blue / orange chips, F-08); the chips
are now a single blue family.

### Category colours

DB/seed `category.color` values bypassed the tokens (7 off-brand hues
live: cyan `#06b6d4`, pink `#ec4899`, orange `#f97316`, emerald
`#10b981`, yellow `#eab308`, violet `#8b5cf6`, teal `#14b8a6` — F-07).
Render code must **not** use `cat.color`. Use
`src/lib/categoryTokens.ts` (`categoryDotClass(slug)`):

| Category slug | Token | Class |
|---|---|---|
| `make-money-online`, `online-income`, `personal-finance`, `business-side-hustles` | Money Green | `bg-money` |
| `affiliate-marketing` | Affiliate Amber | `bg-affiliate` |
| everything else (incl. `technology-ai`, `gadgets-hardware`, `jobs-abroad-visa`, `education-skills`, `health-lifestyle`) | Artho Blue | `bg-brand-600` |

## Typography tokens

| Token | Value | Role |
|---|---|---|
| `font-display` | `var(--font-display)` → Sora 600/700/800 | Headlines, card titles, H1–H3 |
| `font-sans` | `var(--font-inter)` → Inter 400/500/600/700 | Body — everything else. The `<body>` carries `font-sans` and `globals.css` sets the same stack, so the loaded Inter face actually renders (F-03: it was downloaded and never used) |
| `font-bengali` | `var(--font-bengali)` → Noto Sans Bengali 400/500/600/700 | Any বাংলা string, same sizes as its English twin. Loaded in `layout.tsx` with `bengali` + `latin` subsets; previously latin-only Inter/Sora were loaded and Bengali fell back to a system font |

Scale: display 36/44 (mobile 30/36), H2 24/32, H3 18/26, body 16/26,
small 13/20. Article body 17/1.8. Line length under 80 characters.

## Contrast rules (F-01)

- Light mode, small text: lightest permitted colour is `slate-500`
  `#64748B` (4.76:1 on white). `slate-400` `#94a3b8` is 2.56:1 — banned
  in light mode.
- Dark mode (on Ink `#0B1220`): `slate-400` is 7.30:1 and stays legal;
  `slate-300` is 12.61:1. Pattern for small meta text:
  `text-slate-500 dark:text-slate-400`.
- Trending label: `text-rose-600 dark:text-rose-400` (rose-500 was
  3.67:1 on white).

## Where tokens are used

| Token | Used in |
|---|---|
| `paper` / `ink` | `src/app/layout.tsx` body (`bg-paper dark:bg-ink`); category hero (`bg-ink`) |
| `brand` | Links, buttons, active nav, logo mark (Navbar, Footer, PostCard, pages) |
| `money` | Money-category dots (`categoryDotClass`), money content |
| `trending` | Trending labels/markers (`text-rose-600` = `trending` value) |
| `affiliate` | Affiliate labels, HeroField amber lane-crossing segment (`rgba(217,119,6,0.85)`) |
| `font-display` / `font-sans` / `font-bengali` | `layout.tsx` font loading; `globals.css` body stack; headings/body site-wide |

## Notes

- HeroField canvas colours are hard-coded RGBA in
  `src/components/design/HeroField.tsx` (canvas API takes no Tailwind
  classes): blue lanes `rgba(96,165,250,…)`, fast-particle flare
  `rgba(59,130,246,0.55)` (brand.500), amber segment
  `rgba(217,119,6,0.85)` (affiliate). No cyan, no violet.
- No purple gradients anywhere. The category hero gradient
  (`from-blue-900/30 via-slate-900 to-indigo-950/40`) was replaced with
  solid `bg-ink` (F-11).
- Dark surfaces are Ink `#0B1220`, never `slate-950` / `#111` / pure
  black as a page background.
