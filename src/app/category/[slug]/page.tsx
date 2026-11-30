import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { Folder, ChevronRight } from 'lucide-react';
import { getCategoryBySlug, getPosts, getCategories } from '@/lib/db';
import PostCard from '@/components/blog/PostCard';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export const revalidate = 3600;

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);
  if (!category) {
    return { title: 'Category Not Found' };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  // No "| ArthoVerse" suffix here — the layout title template appends it once.
  const title = `${category.name} - Guides & Reviews`;
  const description = category.description || `Read the latest articles on ${category.name} at ArthoVerse.`;
  const url = `${siteUrl}/category/${category.slug}`;
  const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(category.name)}&category=${encodeURIComponent(category.name)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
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

export default async function CategoryPage({ params }: CategoryPageProps) {
  const category = await getCategoryBySlug(params.slug);
  if (!category) {
    notFound();
  }

  const { posts } = await getPosts({
    categorySlug: category.slug,
    limit: 50,
    status: 'published'
  });

  const allCategories = await getCategories();

  return (
    <div className="min-h-screen py-6">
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
              {posts.length} {posts.length === 1 ? 'Article' : 'Articles'}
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
