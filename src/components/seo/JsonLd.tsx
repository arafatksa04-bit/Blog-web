'use client';

import React from 'react';
import { Post } from '@/types';
import type { Article, BreadcrumbList, WithContext } from 'schema-dts';

interface JsonLdProps {
  post: Post;
  siteUrl?: string;
}

export default function JsonLd({ post, siteUrl }: JsonLdProps) {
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
    const priceNum = topProduct.price ? topProduct.price.replace(/[^0-9.]/g, '') : '';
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

  // Automatic FAQ Extraction for 2026 AEO/GEO FAQPage Schema
  // Matches FAQ questions in <h2> or <h3> followed by a <p> answer, and
  // requires a "?" in the question so plain section headings are not
  // misread as questions. (Previously: <h3> only, and only inside content
  // containing the word "FAQ" — so only 1 of 2 FAQ posts got FAQPage.)
  const faqEntities: any[] = [];
  if (post.content) {
    const faqRegex = /<h[23]>([^<]+)<\/h[23]>\s*<p>([^<]+)<\/p>/gi;
    let match;
    while ((match = faqRegex.exec(post.content)) !== null) {
      const question = match[1].trim();
      const answer = match[2].trim();
      if (question.length > 5 && question.includes('?') && answer.length > 10) {
        faqEntities.push({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: answer
          }
        });
      }
    }
  }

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
