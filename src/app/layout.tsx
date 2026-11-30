import type { Metadata } from 'next';
import { Inter, Sora, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/components/LanguageContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnalyticsTracker from '@/components/analytics/AnalyticsTracker';

// Display face (headlines, card titles) + body face. Previously the
// tailwind config referenced var(--font-inter) but no font was ever loaded,
// so the whole site silently fell back to the system stack.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

// Bengali face (BRAND.md / arthoverse-current.md): বাংলা strings render in
// Noto Sans Bengali at the same sizes as their English twin. Previously
// only latin-subset Inter/Sora were loaded, so Bengali fell back to a
// system font. Weights match Inter so `font-bengali` can stand in for
// `font-sans` weight-for-weight.
const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali',
  display: 'swap',
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ArthoVerse | Make Money, Learn Tech, Live Better',
    template: '%s | ArthoVerse'
  },
  description:
    'Empowering creators and professionals to make money online, master AI & tech, land high-paying jobs abroad, and achieve financial independence. Bilingual in English & Bengali.',
  keywords: [
    'Make Money Online 2026',
    'Jobs Abroad Visa Sponsorship',
    'AI & Tech Guides',
    'Google AdSense High CPC',
    'Affiliate Marketing Blueprint',
    'Personal Finance Investing',
    'Remote Work Careers'
  ],
  // NOTE: no global canonical here. A single homepage canonical on every
  // page told Google that /blog, /about, /search and every other page were
  // duplicates of the homepage. Each page sets its own self-canonical;
  // pages without one get none (Google treats that as self-canonical).
  // NOTE: no site-wide hreflang here either. hreflang must point at the
  // URL of the page it is on, so a root-level en/x-default pair (the
  // homepage URL) would be wrong on /blog, /about, /admin, etc. hreflang
  // is set per-URL instead: in the sitemap (xhtml:link, en + x-default,
  // self-referential) and in each page's own generateMetadata that
  // defines alternates (e.g. category pages). No 'bn' alternate is
  // emitted anywhere: there is no separate Bengali URL — the Bengali
  // version is a block inside the same English URL — so a bn hreflang
  // target does not exist to point at. Do not invent one.
  authors: [{ name: 'ArthoVerse Editorial Team' }],
  creator: 'ArthoVerse',
  icons: {
    icon: '/icon.svg'
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'bn_BD',
    url: siteUrl,
    siteName: 'ArthoVerse',
    title: 'ArthoVerse | Make Money, Learn Tech, Live Better',
    description: 'Empowering creators and professionals to make money online, master AI & tech, land high-paying jobs abroad, and achieve financial independence.',
    images: [
      {
        url: `${siteUrl}/api/og?title=${encodeURIComponent('Make Money, Learn Tech, Live Better')}&category=ArthoVerse`,
        width: 1200,
        height: 630,
        alt: 'ArthoVerse — Make Money, Learn Tech, Live Better'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ArthoVerse | Make Money, Learn Tech, Live Better',
    description: 'Empowering creators and professionals to make money online, master AI & tech, and land jobs abroad.',
    images: [
      `${siteUrl}/api/og?title=${encodeURIComponent('Make Money, Learn Tech, Live Better')}&category=ArthoVerse`
    ]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const orgWebsiteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'ArthoVerse',
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/icon.svg`
        },
        description: 'Independent digital publishing network dedicated to online income, AI technology, personal finance, and international career relocation.'
        // NOTE: sameAs social profiles were removed 30 Nov 2026 — the listed
        // twitter/facebook/linkedin profiles are unverified (twitter.com/arthoverse
        // 404s). Re-add only profiles that exist and belong to ArthoVerse.
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'ArthoVerse',
        publisher: {
          '@id': `${siteUrl}/#organization`
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      }
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${sora.variable} ${notoSansBengali.variable}`}>
      <head>
        {/* Organization & WebSite JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgWebsiteSchema) }}
        />
        {/* RSS autodiscovery + llms.txt discovery for AI agents. */}
        <link rel="alternate" type="application/rss+xml" title="ArthoVerse RSS Feed" href={`${siteUrl}/feed.xml`} />
        <link rel="describedby" href={`${siteUrl}/llms.txt`} />
        {/* Google AdSense Script */}
        {process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
          />
        )}
        {/* Theme init (class-driven dark mode): runs before paint so there is
            no light/dark flash. Previously globals.css switched the body on
            prefers-color-scheme while Tailwind waited for a .dark class that
            nothing ever set — dark OS + light components. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('arthoverse-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      {/* Paper/Ink body (brand tokens, not slate-50/950): light background is
          Paper #F8FAFC, dark background is Ink #0B1220. `font-sans` makes the
          loaded Inter face actually render (F-03). */}
      <body className="min-h-screen flex flex-col bg-paper dark:bg-ink font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
        {/* Public Visitor Analytics (GA4 & Vercel Web Analytics) - Excluded on /admin */}
        <AnalyticsTracker />
      </body>
    </html>
  );
}
