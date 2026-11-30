/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#0B1220',
        paper: '#F8FAFC',
        // Brand accent tokens (BRAND.md) — one accent per job: blue = brand,
        // green = money/earnings, rose = trending, amber = affiliate/deals.
        // Single-value tokens on purpose: accents are used flat or with
        // opacity modifiers (bg-money/10), never as multi-step scales.
        money: '#059669',
        trending: '#E11D48',
        affiliate: '#D97706',
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        // NOTE (30 Nov 2026, ui-ux-pro-max token pass): the `accent` orange
        // scale (#f97316 / #ea580c / #c2410c) is REMOVED. It matched no brand
        // colour — brand amber is #D97706 (now `affiliate`) — and grep
        // confirmed zero `accent-*` uses in src/, so nothing was re-pointed.
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Noto Sans Bengali', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
        bengali: ['var(--font-bengali)', 'Noto Sans Bengali', 'Hind Siliguri', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
