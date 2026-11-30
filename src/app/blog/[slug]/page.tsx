import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { 
  Calendar, 
  Clock, 
  Eye, 
  ChevronRight, 
  Sparkles
} from 'lucide-react';
import { getPostBySlug, getPosts } from '@/lib/db';
import { cleanSeoTitle, optimizedImageUrl, truncateMeta } from '@/lib/seo';
import { markdownToHtml } from '@/lib/markdown';
import AdSenseSlot from '@/components/monetization/AdSenseSlot';
import AffiliateDisclosure from '@/components/monetization/AffiliateDisclosure';
import ProductCard from '@/components/monetization/ProductCard';
import ComparisonTable from '@/components/monetization/ComparisonTable';
import ShareButtons from '@/components/blog/ShareButtons';
import CommentsSection from '@/components/blog/CommentsSection';
import JsonLd from '@/components/seo/JsonLd';
import { categoryDotClass } from '@/lib/categoryTokens';

interface PostPageProps {
  params: {
    slug: string;
  };
}

// ISR: pages revalidate at most hourly, and /api/posts revalidates on demand
// (revalidatePath) whenever a post is created or updated, so new edits still
// appear immediately. Previously force-dynamic + revalidate=0 meant every
// request hit Supabase 2-3 times with no caching (TTFB 1-2.8 s measured).
export const revalidate = 3600;

// Dynamic Next.js SEO Metadata Generation
export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug, false);
  if (!post) {
    return { title: 'Post Not Found | ArthoVerse' };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const postUrl = `${siteUrl}/blog/${post.slug}`;
  const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&category=${encodeURIComponent(post.category?.name || 'ArthoVerse')}`;
  // Stored seo_title values may end in "| ProTechPulse" (dead brand) or
  // "| ArthoVerse". The layout title template appends "| ArthoVerse" once,
  // so strip any stored suffix here — otherwise titles render doubled
  // ("... | ProTechPulse | ArthoVerse", verified live 30 Nov 2026).
  const title = cleanSeoTitle(post.seo_title) || post.title;
  const description = truncateMeta(post.meta_description || post.excerpt);

  return {
    title,
    description,
    keywords: post.tags,
    authors: [{ name: 'ArthoVerse' }],
    alternates: {
      canonical: postUrl,
      // No Bengali URL exists (BN is a block inside the English post URL),
      // so no fabricated `bn` hreflang — only the real URL + x-default.
      languages: { en: postUrl, 'x-default': postUrl }
    },
    openGraph: {
      type: 'article',
      url: postUrl,
      title,
      description,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      authors: ['ArthoVerse'],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage]
    }
  };
}

// Injects in-article AdSense units compliant with Better Ads Standards & content density
function renderArticleContentWithAds(html: string) {
  // Split by paragraph closing tag
  const paragraphs = html.split('</p>');

  // If very short content (<= 2 paragraphs), render simple flow with mid-ad
  if (paragraphs.length <= 2) {
    return (
      <>
        <div className="article-prose" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="my-6">
          <AdSenseSlot slot="in_article" slotId="ads-post-incontent-mid" />
        </div>
      </>
    );
  }

  // 1. After 2nd paragraph
  const segment1 = paragraphs.slice(0, 2).join('</p>') + '</p>';

  // 2. Middle point of remaining paragraphs
  const remaining = paragraphs.slice(2);
  const midIndex = Math.max(1, Math.floor(remaining.length / 2));
  const segment2 = remaining.slice(0, midIndex).join('</p>') + (remaining.length > 0 ? '</p>' : '');
  const segment3 = remaining.slice(midIndex).join('</p>');

  return (
    <>
      <div className="article-prose" dangerouslySetInnerHTML={{ __html: segment1 }} />
      
      {/* 1. In-article AdSense unit after 2nd paragraph */}
      <div className="my-6">
        <AdSenseSlot slot="in_article" slotId="ads-post-after-p2" />
      </div>

      <div className="article-prose" dangerouslySetInnerHTML={{ __html: segment2 }} />
      
      {/* 2. In-article AdSense unit in the middle of the article */}
      <div className="my-6">
        <AdSenseSlot slot="in_article" slotId="ads-post-incontent-mid" />
      </div>

      {segment3 && segment3.trim().length > 0 && (
        <div className="article-prose" dangerouslySetInnerHTML={{ __html: segment3 }} />
      )}
    </>
  );
}

export default async function SinglePostPage({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug, true);

  if (!post) {
    notFound();
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const postUrl = `${siteUrl}/blog/${post.slug}`;

  // Post bodies are stored as Markdown (live corpus) or legacy HTML (old
  // seed posts). Convert once here to sanitised HTML: this is what renders
  // (so "## " becomes real <h2> and the .article-prose CSS applies) and
  // the same HTML is passed to JsonLd so the FAQPage extractor sees the
  // rendered headings instead of raw Markdown (audit F-13/F-14).
  const contentHtml = markdownToHtml(post.content);
  const contentBnHtml =
    post.content_bn && post.content_bn.length > 50 ? markdownToHtml(post.content_bn) : '';

  // Fetch related posts in same category
  const { posts: allPosts } = await getPosts({
    categorySlug: post.category?.slug,
    limit: 4,
    status: 'published'
  });
  const relatedPosts = allPosts.filter((p) => p.id !== post.id).slice(0, 3);

  const formattedDate = new Date(post.published_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <article className="min-h-screen pb-20">
      {/* Schema.org JSON-LD Structured Data */}
      <JsonLd post={post} siteUrl={siteUrl} contentHtml={contentHtml} />

      {/* Top Breadcrumb Navigation */}
      <div className="bg-slate-100/60 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/blog" className="hover:text-blue-600 dark:hover:text-blue-400">
              Blog
            </Link>
            {post.category && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link
                  href={`/category/${post.category.slug}`}
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {post.category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-800 dark:text-slate-300 truncate max-w-xs sm:max-w-md">
              {post.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Top Leaderboard Ad */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <AdSenseSlot slot="leaderboard" slotId="ads-post-top" />
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        {post.category && (
          <Link
            href={`/category/${post.category.slug}`}
            className="inline-block text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full mb-4 hover:bg-blue-100 transition"
          >
            {post.category.name}
          </Link>
        )}

        <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight">
          {post.title}
        </h1>

        {post.title_bn && post.title_bn !== post.title && (
          <p className="mt-2 text-base sm:text-lg font-medium text-slate-600 dark:text-slate-400">
            {post.title_bn}
          </p>
        )}

        {/* Excerpt / Lead */}
        {post.excerpt && (
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {post.excerpt}
          </p>
        )}

        {/* Meta Bar */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-3">
            {post.category && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-xs ${categoryDotClass(post.category.slug || '')}`}
              >
                {post.category.name}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              <span>{formattedDate}</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.reading_time}</span>
            </span>
            {post.view_count ? (
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>{post.view_count} {post.view_count === 1 ? 'view' : 'views'}</span>
              </span>
            ) : null}
          </div>
        </div>

        {/* FTC Affiliate Disclosure Banner */}
        {post.affiliate_disclosure && (
          <AffiliateDisclosure className="mt-6" />
        )}
      </header>

      {/* Featured Hero Image */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="rounded-2xl overflow-hidden shadow-xl bg-slate-900 max-h-[500px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizedImageUrl(post.featured_image, 1200)}
            alt={post.alt_text || post.title}
            className="w-full h-full object-cover"
            loading="eager"
            width={1200}
            height={630}
          />
        </div>
        {post.alt_text && (
          <p className="text-center text-[11px] text-slate-400 mt-2 italic">
            {post.alt_text}
          </p>
        )}
      </div>

      {/* Main Content & Sidebar Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Article Body (8 cols) */}
          <div className="lg:col-span-8">
            {/* Top Share Bar */}
            <ShareButtons title={post.title} url={postUrl} />

            {/* Primary Content rendered with In-Article Ads (after p2 and in middle) */}
            {renderArticleContentWithAds(contentHtml)}

            {/* If Bengali translation exists and differs, render localized content tab / block */}
            {contentBnHtml && (
              <div className="my-10 p-6 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50">
                <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold mb-4">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm">বাংলা সংস্করণ (Bengali Full Translation):</span>
                </div>
                <div
                  className="article-prose"
                  dangerouslySetInnerHTML={{ __html: contentBnHtml }}
                />
              </div>
            )}

            {/* 3. Display Ad immediately after article content (before related posts / products) */}
            <div className="my-8">
              <AdSenseSlot slot="display" slotId="ads-post-after-content" />
            </div>

            {/* Structured Affiliate Comparison Table if present */}
            {post.affiliate_links && post.affiliate_links.length > 1 && (
              <div className="my-10">
                <ComparisonTable
                  products={post.affiliate_links}
                  title="Featured Products Compared"
                />
              </div>
            )}

            {/* Individual Product Review Cards */}
            {post.affiliate_links && post.affiliate_links.length > 0 && (
              <div className="my-8 space-y-6">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
                  Detailed Product Breakdown & Verified Deals
                </h3>
                {post.affiliate_links.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            )}

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Tags:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="text-xs px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 text-slate-700 dark:text-slate-300 transition"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Bottom Social Share */}
            <ShareButtons title={post.title} url={postUrl} />

            {/* Comments Section */}
            <CommentsSection postId={post.id} />
          </div>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-8">
            {/* 4. Sticky AdSense Sidebar (300x250 / 336x280) on Desktop */}
            <div className="sticky top-24 space-y-6">
              <AdSenseSlot slot="sidebar" slotId="ads-post-sidebar-sticky" />

              {/* Related Posts in same category */}
              {relatedPosts.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">
                    Related Articles
                  </h4>
                  <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
                    {relatedPosts.map((rp, idx) => (
                      <Link
                        key={rp.id}
                        href={`/blog/${rp.slug}`}
                        className={`block group ${idx > 0 ? 'pt-4' : ''}`}
                      >
                        <h5 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2">
                          {rp.title}
                        </h5>
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          {rp.reading_time}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
