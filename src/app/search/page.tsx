import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';
import { getPosts } from '@/lib/db';
import PostCard from '@/components/blog/PostCard';
import ViewCountsBatch from '@/components/blog/ViewCountsBatch';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search Results',
  // Search result pages are thin duplicates (hundreds of /search?q=<tag>
  // URLs, all with the same title/description). Keep them usable for
  // visitors but out of the search index.
  robots: { index: false, follow: true }
};

interface SearchPageProps {
  searchParams: {
    q?: string;
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || '';
  const { posts, total } = await getPosts({
    search: query,
    limit: 30,
    status: 'published'
  });

  return (
    <div className="min-h-screen py-8">
      <ViewCountsBatch />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdSenseSlot slot="leaderboard" slotId="ads-search-top" />

        <div className="my-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Search className="w-4 h-4" />
            <span>Search Results</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {query ? (
              <>Results for: &ldquo;<span className="text-blue-600 dark:text-blue-400">{query}</span>&rdquo;</>
            ) : (
              'Search all articles'
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Found {total} {total === 1 ? 'article' : 'articles'} matching your search query.
          </p>

          <form action="/search" method="GET" className="mt-6 max-w-xl">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search laptops, AI models, AdSense, reviews..."
                className="w-full pl-10 pr-24 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No matching articles found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try searching with broader terms like &quot;AI&quot;, &quot;Laptop&quot;, or &quot;AdSense&quot;.
            </p>
            <Link
              href="/blog"
              className="mt-4 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
            >
              <span>Browse all articles</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
