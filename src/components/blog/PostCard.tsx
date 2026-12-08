'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Eye, Calendar, ArrowRight, Flame, Award } from 'lucide-react';
import { Post } from '@/types';
import { optimizedImageUrl } from '@/lib/seo';
import { formatViewsLabel } from './ViewTracker';
import { useLanguage } from '@/components/LanguageContext';
import { Badge } from '@/components/ui/badge';

interface PostCardProps {
  post: Post;
  variant?: 'standard' | 'featured' | 'compact' | 'horizontal';
  /**
   * Heading level for the card title. Defaults to `h2`: list pages
   * (homepage, category, blog index, search) sit directly under the
   * page H1, and the audit found category pages jumping H1 → H3 with
   * no h2 (F-05). Pass `h3` only when the card is nested under an H2
   * section heading. The `featured` variant always renders h2.
   */
  headingLevel?: 'h2' | 'h3';
}

export default function PostCard({ post, variant = 'standard', headingLevel = 'h2' }: PostCardProps) {
  const { lang, t } = useLanguage();
  const TitleTag = headingLevel;

  const title = (lang === 'bn' && post.title_bn) ? post.title_bn : post.title;
  const excerpt = (lang === 'bn' && post.excerpt_bn) ? post.excerpt_bn : post.excerpt;
  const postUrl = `/blog/${post.slug}`;

  const formattedDate = new Date(post.published_at).toLocaleDateString(
    lang === 'bn' ? 'bn-BD' : 'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  if (variant === 'featured') {
    return (
      <div className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl transition hover:border-blue-500/50 flex flex-col lg:flex-row">
        {/* Image Container — the whole image is a link to the post (tap target). */}
        <Link href={postUrl} className="relative block w-full lg:w-3/5 h-72 sm:h-96 lg:h-auto overflow-hidden bg-slate-950" aria-label={title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizedImageUrl(post.featured_image, 1200)}
            alt={post.alt_text || post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500 ease-out"
            loading="eager"
            width={1200}
            height={630}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent lg:hidden" />
          
          {/* Featured pill */}
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge className="gap-1 px-3 py-1 text-xs uppercase tracking-wider shadow-lg">
              <Award className="w-3.5 h-3.5" />
              <span>{t('featured')}</span>
            </Badge>
            {post.is_trending && (
              <Badge variant="trending" className="gap-1 px-3 py-1 text-xs uppercase tracking-wider shadow-lg">
                <Flame className="w-3.5 h-3.5" />
                <span>Hot</span>
              </Badge>
            )}
          </div>
        </Link>

        {/* Content Container */}
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between lg:w-2/5">
          <div className="space-y-4">
            {post.category && (
              <Link
                href={`/category/${post.category.slug}`}
                className="inline-block text-xs font-bold uppercase tracking-wider text-blue-400 hover:text-blue-300"
              >
                {lang === 'bn' ? post.category.name_bn || post.category.name : post.category.name}
              </Link>
            )}

            <Link href={postUrl} className="block group">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-blue-400 transition leading-tight">
                {title}
              </h2>
            </Link>

            <p className="text-sm text-slate-300 line-clamp-3 leading-relaxed">
              {excerpt}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center space-x-2 text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[12px]">{formattedDate}</span>
            </div>

            <div className="flex items-center space-x-3">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.reading_time}</span>
              </span>
              {/* Views always shown; "—" when no real count exists yet —
                  never a placeholder (audit F-10: `view_count || 1` invented
                  "1 views"). Tagged for the ViewCountsBatch fresh-count fetch. */}
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span data-view-slug={post.slug}>{formatViewsLabel(post.view_count)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col sm:flex-row">
        <Link href={postUrl} className="block w-full sm:w-52 h-44 sm:h-auto shrink-0 relative overflow-hidden bg-slate-100 dark:bg-slate-800" aria-label={title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizedImageUrl(post.featured_image, 400)}
            alt={post.alt_text || post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy"
            width={400}
            height={300}
          />
        </Link>
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              {post.category && (
                <Link
                  href={`/category/${post.category.slug}`}
                  className="font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider text-[11px]"
                >
                  {lang === 'bn' ? post.category.name_bn || post.category.name : post.category.name}
                </Link>
              )}
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">{formattedDate}</span>
            </div>

            <Link href={postUrl} className="block group">
              <TitleTag className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2 leading-snug">
                {title}
              </TitleTag>
            </Link>

            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              {excerpt}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{post.reading_time}</span>
            </span>
            {/* Views always shown; "—" when no real count exists yet (audit F-10). */}
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              <span data-view-slug={post.slug}>{formatViewsLabel(post.view_count)}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Standard vertical magazine card
  return (
    <article className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-xl hover:border-blue-400/50 dark:hover:border-blue-500/50 transition duration-300 flex flex-col">
      {/* Image with Tag Overlay */}
      <Link href={postUrl} className="relative block w-full h-48 sm:h-52 overflow-hidden bg-slate-100 dark:bg-slate-800" aria-label={title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={optimizedImageUrl(post.featured_image, 800)}
          alt={post.alt_text || post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500 ease-out"
          loading="lazy"
          width={800}
          height={450}
        />

        <div className="absolute top-3 left-3 flex gap-1.5">
          {post.category && (
            <Badge size="sm">
              {lang === 'bn' ? post.category.name_bn || post.category.name : post.category.name}
            </Badge>
          )}
          {post.is_trending && (
            <Badge variant="trending" size="sm" className="gap-0.5 px-2 py-0.5">
              <Flame className="w-3 h-3" />
              <span>HOT</span>
            </Badge>
          )}
        </div>

        {post.affiliate_links && post.affiliate_links.length > 0 && (
          <Badge variant="affiliate" size="sm" className="absolute bottom-3 right-3 px-2 py-0.5 font-semibold">
            Reviews & Deals
          </Badge>
        )}
      </Link>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{formattedDate}</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{post.reading_time}</span>
            </span>
          </div>

          <Link href={postUrl} className="block">
            <TitleTag className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2 leading-snug">
              {title}
            </TitleTag>
          </Link>

          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
            {excerpt}
          </p>
        </div>

        {/* Footer — date already shown in the meta row above; footer shows
            views + the read-more action instead of repeating the date. */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {/* Views always shown; "—" when no real count exists yet (audit F-10). */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span data-view-slug={post.slug}>{formatViewsLabel(post.view_count)}</span>
          </div>

          <Link
            href={postUrl}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition flex items-center gap-1"
          >
            <span>{t('read_more')}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
