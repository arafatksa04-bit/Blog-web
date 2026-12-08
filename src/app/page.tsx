import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { 
  Sparkles, 
  Flame, 
  TrendingUp, 
  ArrowRight, 
  Award,
  Globe2,
  Banknote,
  Plane,
  Bot,
  Smartphone,
  Eye
} from 'lucide-react';

// Homepage self-canonical (the root layout deliberately sets no global
// canonical, so each page declares its own).
export const metadata: Metadata = {
  alternates: {
    canonical: 'https://arthoverse.vercel.app',
    // No Bengali URL exists (BN is a block inside the English page), so no
    // fabricated `bn` hreflang — only the real English URL + x-default.
    languages: { en: 'https://arthoverse.vercel.app', 'x-default': 'https://arthoverse.vercel.app' }
  }
};
import { getPosts, getCategories, getTopPosts } from '@/lib/db';
import { categoryDotClass } from '@/lib/categoryTokens';
import PostCard from '@/components/blog/PostCard';
import ViewCountsBatch from '@/components/blog/ViewCountsBatch';
import HeroField from '@/components/design/HeroField';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';
import ComparisonTable from '@/components/monetization/ComparisonTable';
import { initialPosts } from '@/data/seedData';

// ISR: revalidate at most hourly; /api/posts revalidates on demand
// (revalidatePath) when a post is created or updated.
export const revalidate = 3600;

export default async function HomePage() {
  const { posts } = await getPosts({ limit: 16, status: 'published' });
  const categories = await getCategories();

  // Find featured post, or fallback to first post
  const featuredPost = posts.find((p) => p.is_featured) || posts[0] || initialPosts[0];
  const regularPosts = posts.filter((p) => p.id !== featuredPost?.id);
  const trendingPosts = posts.filter((p) => p.is_trending);
  const bengaliPosts = posts.filter((p) => p.language === 'bn' || p.language === 'both');
  const mostRead = await getTopPosts(5);

  // Featured affiliate products from seed data
  const sampleComparisonProducts = initialPosts[0]?.affiliate_links || [];

  return (
    <div className="min-h-screen">
      <ViewCountsBatch />
      {/* 1. Top Header Leaderboard AdSense Slot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <AdSenseSlot slot="leaderboard" slotId="ads-header-top" />
      </div>

      {/* 3-Second Brand Hero Statement */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <div className="relative overflow-hidden rounded-3xl bg-ink border border-slate-800 p-6 sm:p-8 shadow-xl text-left flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Generative "Flow Ledger" field — one quiet visual moment,
              drawn once behind the copy, never animated. */}
          <HeroField seed={2026} />
          <div className="relative z-10 space-y-3 max-w-2xl">
            <div className="h-[3px] w-12 rounded bg-blue-500" aria-hidden="true" />
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Independent Tech, Income &amp; Career Lab</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Make Money, Learn Tech, Live Better.
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Empirical playbooks for Google AdSense monetization, AI automation, high-paying tech jobs abroad, and verified hardware benchmarks. Written natively in English &amp; বাংলা.
            </p>
          </div>

          {/* Hero category chips — ONE accent family (Artho Blue) per the
              brand rule "one accent per viewport" (F-08). Previously four
              accents sat side by side: emerald, pink, blue, orange — pink
              and orange are not brand hues at all. Links, icons and copy
              are unchanged; only the colour classes. */}
          <div className="relative z-10 flex flex-wrap items-center justify-center md:justify-end gap-2 text-xs shrink-0 max-w-md">
            <Link
              href="/category/make-money-online"
              className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold transition flex items-center gap-1.5"
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>Make Money</span>
            </Link>
            <Link
              href="/category/jobs-abroad-visa"
              className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold transition flex items-center gap-1.5"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Jobs Abroad</span>
            </Link>
            <Link
              href="/category/technology-ai"
              className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold transition flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI &amp; Tech</span>
            </Link>
            <Link
              href="/category/gadgets-hardware"
              className="px-3 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold transition flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Gadgets</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Hero / Magazine Header Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {featuredPost && (
          <PostCard post={featuredPost} variant="featured" />
        )}
      </section>

      {/* Most Read — server-rendered from real stored view counts.
          Renders nothing until at least one post has a real view. */}
      {mostRead.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" aria-label="Most read articles">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-sm mb-4">
              <Eye className="w-4 h-4" />
              <h2 className="uppercase tracking-wider text-xs">Most Read</h2>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {mostRead.map((p, i) => (
                <li key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="block group">
                    <span className="text-lg font-black text-slate-300 dark:text-slate-700 group-hover:text-blue-500 transition font-mono">
                      0{i + 1}
                    </span>
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition leading-snug line-clamp-2 mt-1">
                      {p.title}
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {p.view_count === 1 ? '1 view' : `${(p.view_count || 0).toLocaleString()} views`}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 2. Leaderboard/Display Ad directly under the Hero section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <AdSenseSlot slot="leaderboard" slotId="ads-home-under-hero" />
      </div>

      {/* Trending & Latest Grid with Sticky Sidebar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  Latest Insights & Deep Dives
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Articles Grid: First 4 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {regularPosts.slice(0, 4).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* 3. In-Feed Ad after every 4 post cards in Latest Insights */}
            <div className="my-6">
              <AdSenseSlot slot="in_feed" slotId="ads-home-infeed-1" />
            </div>

            {/* Articles Grid: Next 4 Cards */}
            {regularPosts.length > 4 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {regularPosts.slice(4, 8).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}

            {/* In-Feed Ad after 8 post cards if more posts exist */}
            {regularPosts.length > 8 && (
              <div className="my-6">
                <AdSenseSlot slot="in_feed" slotId="ads-home-infeed-2" />
              </div>
            )}

            {/* Remaining Posts in Horizontal Style */}
            {regularPosts.length > 8 && (
              <div className="space-y-4">
                {regularPosts.slice(8).map((post) => (
                  <PostCard key={post.id} post={post} variant="horizontal" />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Trending News Widget */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
              {/* Trending label contrast (F-01): rose-500 #f43f5e on white is
                  3.67:1 — fails AA. rose-600 #E11D48 (the Trending Rose
                  token) is 4.5:1+ in light mode; rose-400 keeps dark mode
                  passing on the dark sidebar. */}
              <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-bold text-sm mb-4">
                <Flame className="w-4 h-4 fill-rose-600 dark:fill-rose-400" />
                <h3 className="uppercase tracking-wider text-xs">Trending This Week</h3>
              </div>
              <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
                {trendingPosts.slice(0, 4).map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/blog/${p.slug}`}
                    className={`block group ${i > 0 ? 'pt-4' : ''}`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-lg font-black text-slate-300 dark:text-slate-700 group-hover:text-blue-500 transition font-mono">
                        0{i + 1}
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition leading-snug line-clamp-2">
                          {p.title}
                        </h4>
                        {/* F-01: lightest small text in light mode is
                            slate-500 (4.76:1), not slate-400 (2.56:1);
                            slate-400 stays for dark mode (7.30:1 on ink). */}
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
                          {p.reading_time}{p.view_count ? ` • ${p.view_count} ${p.view_count === 1 ? 'view' : 'views'}` : ''}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Categories Explorer */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4 uppercase tracking-wider text-xs">
                Explore by Topic
              </h3>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group text-xs text-slate-700 dark:text-slate-300"
                  >
                    <div className="flex items-center space-x-2.5">
                      {/* Category dot from the brand token map
                          (src/lib/categoryTokens.ts), not the DB colour —
                          F-07: DB colours carried 7 off-brand hues. */}
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${categoryDotClass(cat.slug)}`}
                      />
                      <span className="font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {cat.post_count || 0}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sticky Sidebar AdSense Slot on Desktop */}
            <div className="sticky top-24">
              <AdSenseSlot slot="sidebar" slotId="ads-home-sidebar-sticky" />
            </div>
          </aside>
        </div>
      </section>

      {/* Interactive Affiliate Monetization Showcase */}
      {sampleComparisonProducts.length > 0 && (
        <section className="bg-slate-100/70 dark:bg-slate-900/50 py-12 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Award className="w-3.5 h-3.5" />
                <span>Monetization & Buyer Guides</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Tested Hardware & Development Rigs
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2">
                We independently benchmark every laptop, GPU, and cloud subscription. Buying through our affiliate links supports our independent testing lab at zero extra cost to you.
              </p>
            </div>

            <ComparisonTable
              products={sampleComparisonProducts}
              title="2026 Top AI & Developer Laptops Tested"
            />
          </div>
        </section>
      )}

      {/* Bengali & Bilingual Community Spotlight */}
      {bengaliPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-6">
            <div className="flex items-center space-x-2">
              <Globe2 className="w-5 h-5 text-indigo-500" />
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  বাংলা টেক ও অ্যাডসেন্স গাইড (Bengali Edition)
                </h2>
                <p className="text-xs text-slate-500">
                  বাংলাদেশ ও প্রবাসী বাঙালি পাঠকদের জন্য বিশেষায়িত প্রযুক্তি ও অনলাইন ইনকাম ব্লুপ্রিন্ট
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bengaliPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Display Ad directly above the Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-slate-200 dark:border-slate-800">
        <AdSenseSlot slot="footer" slotId="ads-home-above-footer" />
      </div>
    </div>
  );
}
