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

  // Article Schema
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': post.schema_type === 'Review' ? 'Review' : 'Article',
    headline: post.seo_title || post.title,
    description: post.meta_description || post.excerpt,
    image: [post.og_image || post.featured_image],
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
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
        url: `${baseSiteUrl}/icon.png`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl
    }
  } as unknown as WithContext<Article> & Record<string, any>;

  // If Review schema, add review rating details
  if (post.schema_type === 'Review' && post.affiliate_links && post.affiliate_links.length > 0) {
    const topProduct = post.affiliate_links[0];
    articleSchema.itemReviewed = {
      '@type': 'Product',
      name: topProduct.product_name,
      image: topProduct.image_url || post.featured_image,
      offers: {
        '@type': 'Offer',
        price: topProduct.price ? topProduct.price.replace(/[^0-9.]/g, '') || '0' : '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: topProduct.affiliate_url
      }
    };
    articleSchema.reviewRating = {
      '@type': 'Rating',
      ratingValue: topProduct.rating || 4.8,
      bestRating: '5',
      worstRating: '1'
    };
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
  const faqEntities: any[] = [];
  if (post.content && (post.content.includes('FAQ') || post.content.includes('Frequently Asked Questions'))) {
    const faqRegex = /<h3>([^<]+)<\/h3>\s*<p>([^<]+)<\/p>/gi;
    let match;
    while ((match = faqRegex.exec(post.content)) !== null) {
      const question = match[1].trim();
      const answer = match[2].trim();
      if (question.length > 5 && answer.length > 10) {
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
