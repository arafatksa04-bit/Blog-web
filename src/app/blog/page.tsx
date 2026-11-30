import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { BookOpen, Filter, Search } from 'lucide-react';
import { getPosts, getCategories } from '@/lib/db';
import PostCard from '@/components/blog/PostCard';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Blog & Technical Articles',
  description: 'Explore in-depth articles on AI models, M4 Max hardware, AdSense blueprints, and affiliate revenue strategies.'
};

interface BlogArchiveProps {
  searchParams: {
    category?: string;
    lang?: string;
    q?: string;
  };
}

export default async function BlogPage({ searchParams }: BlogArchiveProps) {
  const { category, lang, q } = searchParams;

  const { posts, total } = await getPosts({
    categorySlug: category,
    language: lang,
    search: q,
    limit: 50,
    status: 'published'
  });

  const categories = await getCategories();

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Ad */}
        <AdSenseSlot slot="leaderboard" slotId="ads-blog-top" />

        {/* Page Title Header */}
        <div className="my-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wider mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Comprehensive Archive</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Tech Insights, Benchmarks & Monetization
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Read expert-tested reviews, Google AdSense growth frameworks, and AI workflows written in English and Bengali.
          </p>

          {/* Filter Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              href="/blog"
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                !category && !lang
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All Articles ({total})
            </Link>

            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/blog?category=${cat.slug}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  category === cat.slug
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {cat.name} ({cat.post_count || 0})
              </Link>
            ))}

            <Link
              href="/blog?lang=bn"
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                lang === 'bn'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
              }`}
            >
              বাংলা নিবন্ধসমূহ
            </Link>
          </div>
        </div>

        {/* Posts Grid */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <React.Fragment key={post.id}>
                <PostCard post={post} />
                {/* Insert an in-article ad slot after the 3rd post */}
                {idx === 2 && (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <AdSenseSlot slot="in_article" slotId="ads-blog-grid-infeed" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No articles found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your filters or search keywords.
            </p>
            <Link
              href="/blog"
              className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
            >
              Reset Filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
