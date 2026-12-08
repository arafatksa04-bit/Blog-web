import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { Folder, ChevronRight } from 'lucide-react';
import { getCategoryBySlug, getPosts, getCategories } from '@/lib/db';
import PostCard from '@/components/blog/PostCard';
import ViewCountsBatch from '@/components/blog/ViewCountsBatch';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';

interface CategoryPageProps {
  params: {
    slug: string;
  };
  searchParams?: {
    page?: string;
  };
}

export const revalidate = 3600;

const PAGE_SIZE = 50;

export async function generateMetadata({ params, searchParams }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);
  if (!category) {
    return { title: 'Category Not Found' };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  // No "| ArthoVerse" suffix here — the layout title template appends it once.
  const title = `${category.name} - Guides & Reviews`;
  const description = category.description || `Read the latest articles on ${category.name} at ArthoVerse.`;
  const baseUrl = `${siteUrl}/category/${category.slug}`;
  const page = Math.max(1, parseInt(searchParams?.page || '1', 10) || 1);
  const url = page > 1 ? `${baseUrl}?page=${page}` : baseUrl;
  const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(category.name)}&category=${encodeURIComponent(category.name)}`;
  return {
    title,
    description,
    // hreflang: this category page exists only in English (its Bengali
    // name is shown on the same page, not at a separate URL), so the only
    // honest alternates are en + x-default, both self-referential. No 'bn'
    // alternate: no Bengali URL exists to point at.
    alternates: { canonical: url, languages: { en: url, 'x-default': url } },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'ArthoVerse',
      images: [{ url: ogImage, width: 1200, height: 630, alt: category.name }]
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] }
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const category = await getCategoryBySlug(params.slug);
  if (!category) {
    notFound();
  }

  // Real pagination (?page=), same pattern as /blog: the old limit: 50
  // with no offset hid every post past the first 50 — Business & Side
  // Hustles has 63 posts, so 13 were unreachable from their own listing
  // and the badge showed "50 Articles" for a 63-post category.
  const page = Math.max(1, parseInt(searchParams?.page || '1', 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const { posts, total } = await getPosts({
    categorySlug: category.slug,
    limit: PAGE_SIZE,
    offset,
    status: 'published'
  });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildPageUrl = (p: number) =>
    p > 1 ? `/category/${category.slug}?page=${p}` : `/category/${category.slug}`;

  const allCategories = await getCategories();

  return (
    <div className="min-h-screen py-6">
      <ViewCountsBatch />
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
        <nav className="flex items-center space-x-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/blog" className="hover:text-blue-600">Categories</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 dark:text-white font-semibold">{category.name}</span>
        </nav>
      </div>

      {/* Category Header Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
        {/* Category hero — solid Ink, not the old blue→indigo gradient
            (F-11: the brand bans purple gradients; `bg-ink` is the token). */}
        <div className="rounded-3xl bg-ink border border-slate-800 p-8 sm:p-10 shadow-xl">
          <div className="flex items-center space-x-2 text-blue-400 font-bold text-xs uppercase tracking-wider mb-3">
            <Folder className="w-4 h-4" />
            <span>Category Hub</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            {category.name}
          </h1>

          {category.name_bn && (
            <p className="text-base text-blue-300 font-medium mt-1">
              {category.name_bn}
            </p>
          )}

          <p className="mt-3 text-slate-300 text-sm max-w-2xl leading-relaxed">
            {category.description}
          </p>

          <div className="mt-6 flex items-center space-x-4 text-xs text-slate-400">
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
              {total} {total === 1 ? 'Article' : 'Articles'}
            </span>
          </div>
        </div>
      </div>

      {/* 1. Leaderboard Ad directly under the Category Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <AdSenseSlot slot="leaderboard" slotId="ads-category-under-header" />
      </div>

      {/* Content & Sidebar Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main List with In-Feed Ads every 4 cards */}
          <div className="lg:col-span-8 space-y-6">
            {posts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {posts.map((post, idx) => (
                  <React.Fragment key={post.id}>
                    <PostCard post={post} />
                    {/* 2. In-feed ad after every 4 post cards */}
                    {(idx + 1) % 4 === 0 && idx < posts.length - 1 && (
                      <div className="col-span-1 sm:col-span-2 my-2">
                        <AdSenseSlot
                          slot="in_feed"
                          slotId={`ads-category-infeed-${idx + 1}`}
                        />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-slate-500 text-sm">
                  No published articles in this category yet. Check back soon!
                </p>
              </div>
            )}

            {/* Pagination — same pattern as /blog */}
            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Category pagination">
                {page > 1 ? (
                  <Link
                    href={buildPageUrl(page - 1)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  >
                    ← Previous
                  </Link>
                ) : (
                  <span className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900 text-slate-400 cursor-not-allowed">
                    ← Previous
                  </span>
                )}
                <span className="px-3 py-2 text-xs text-slate-500">
                  Page {page} of {totalPages} ({total} articles)
                </span>
                {page < totalPages ? (
                  <Link
                    href={buildPageUrl(page + 1)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Next →
                  </Link>
                ) : (
                  <span className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900 text-slate-400 cursor-not-allowed">
                    Next →
                  </span>
                )}
              </nav>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-4">
                Other Categories
              </h3>
              <div className="space-y-2">
                {allCategories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    className={`flex items-center justify-between p-2 rounded-lg text-xs font-medium transition ${
                      c.slug === category.slug
                        ? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{c.name}</span>
                    {/* F-01: lightest small text in light mode is slate-500
                        (4.76:1), not slate-400 (2.56:1); slate-400 stays
                        for dark mode (7.30:1 on ink). */}
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {c.post_count || 0}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 3. Sticky Sidebar Ad (300x250 / 336x280) on Desktop */}
            <div className="sticky top-24">
              <AdSenseSlot slot="sidebar" slotId="ads-category-sidebar-sticky" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
