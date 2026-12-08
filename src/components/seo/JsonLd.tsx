'use client';

import React from 'react';
import { Post } from '@/types';
import type { Article, BreadcrumbList, WithContext } from 'schema-dts';
import { extractFaqs, extractFaqsFromMarkdown } from '@/lib/markdown';

interface JsonLdProps {
  post: Post;
  siteUrl?: string;
  /**
   * Rendered post HTML, when the page already converted the stored
   * Markdown (src/app/blog/[slug]/page.tsx passes it). Falls back to
   * converting post.content here, so the extractor always runs on
   * rendered HTML — never on raw Markdown.
   */
  contentHtml?: string;
}

export default function JsonLd({ post, siteUrl, contentHtml }: JsonLdProps) {
  const baseSiteUrl = (siteUrl || process.env.NEXT_PUBLIC_SITE_URL || 'https://arthoverse.vercel.app').replace(/\/$/, '');
  const postUrl = `${baseSiteUrl}/blog/${post.slug}`;
  const authorUrl = `${baseSiteUrl}/about`;

  // Review schema only when there is a real product to review. Previously
  // any post with schema_type='Review' emitted a fabricated 4.8 rating and
  // a $0 "InStock" offer by default.
  const topProduct = post.schema_type === 'Review' ? post.affiliate_links?.[0] : undefined;
  const isRealReview = !!topProduct?.product_name;
  const schemaType =
    post.schema_type === 'NewsArticle'
      ? 'NewsArticle'
      : post.schema_type === 'BlogPosting'
      ? 'BlogPosting'
      : isRealReview
      ? 'Review'
      : 'Article';

  // Article Schema
  // headline uses post.title (the H1), not seo_title — stored seo_title
  // values may still carry the dead "| ProTechPulse" brand.
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline: post.title,
    description: post.meta_description || post.excerpt,
    image: [post.og_image || post.featured_image],
    datePublished: post.published_at,
    ...(post.updated_at && post.updated_at !== post.published_at
      ? { dateModified: post.updated_at }
      : {}),
    author: {
      '@type': 'Organization',
      name: 'ArthoVerse',
      url: baseSiteUrl
    },
    publisher: {
      '@type': 'Organization',
      name: 'ArthoVerse',
      logo: {
        '@type': 'ImageObject',
        url: `${baseSiteUrl}/icon.svg`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl
    }
  } as unknown as WithContext<Article> & Record<string, any>;

  // If Review schema, add review details — only with real data. No default
  // rating, no $0 price, no InStock claim without a real price.
  if (isRealReview && topProduct) {
    const itemReviewed: Record<string, any> = {
      '@type': 'Product',
      name: topProduct.product_name,
      image: topProduct.image_url || post.featured_image
    };
    const priceNum =
      topProduct.price != null && topProduct.price !== ''
        ? String(topProduct.price).replace(/[^0-9.]/g, '')
        : '';
    if (priceNum && topProduct.affiliate_url) {
      itemReviewed.offers = {
        '@type': 'Offer',
        price: priceNum,
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: topProduct.affiliate_url
      };
    }
    articleSchema.itemReviewed = itemReviewed;
    const ratingNum =
      typeof topProduct.rating === 'number'
        ? topProduct.rating
        : parseFloat(String(topProduct.rating || ''));
    if (ratingNum && ratingNum > 0 && ratingNum <= 5) {
      articleSchema.reviewRating = {
        '@type': 'Rating',
        ratingValue: ratingNum,
        bestRating: '5',
        worstRating: '1'
      };
    }
  }

  // Breadcrumbs Schema
  const breadcrumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseSiteUrl
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: post.category?.name || 'Articles',
        item: `${baseSiteUrl}/category/${post.category?.slug || 'all'}`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: postUrl
      }
    ]
  } as unknown as WithContext<BreadcrumbList>;

  // Automatic FAQ Extraction for 2026 AEO/GEO FAQPage Schema.
  //
  // Previously this regex-matched literal <h2>/<h3> + <p> tags in
  // post.content — but stored content is Markdown, so it could NEVER
  // match and FAQPage fired on 0/182 posts (audit F-13). The extractor
  // now runs on the RENDERED HTML (same conversion as the page body),
  // via extractFaqs() in src/lib/markdown.ts, which handles the stored
  // formats: "## Frequently Asked Questions" + "**Q?** A" bold pairs
  // (new posts), "### Q?" headings + paragraph (flagship post), and a
  // bare "<h2>FAQ</h2>" heading + bold pairs (9 legacy news posts).
  // "The Short Answer" is a direct-answer intro, not a Q&A pair, so it
  // is deliberately not treated as FAQ material.
  const faqEntities: any[] = (contentHtml
    ? extractFaqs(contentHtml)
    : extractFaqsFromMarkdown(post.content)
  ).map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer
    }
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      {faqEntities.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqEntities
            })
          }}
        />
      )}
    </>
  );
}
