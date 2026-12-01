'use client';

import React from 'react';
import { Star, ExternalLink, Check, Award } from 'lucide-react';
import { AffiliateProduct } from '@/types';
import { useLanguage } from '@/components/LanguageContext';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

interface ComparisonTableProps {
  products: AffiliateProduct[];
  title?: string;
}

export default function ComparisonTable({ products, title }: ComparisonTableProps) {
  const { lang, t } = useLanguage();

  if (!products || products.length === 0) return null;

  return (
    <div className="my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden">
      <div className="p-4 sm:p-5 bg-ink text-white flex items-center justify-between">
        <div>
          <h3 className="font-bold text-base sm:text-lg">
            {title || (lang === 'bn' ? 'তুলনামূলক স্পেসিফিকেশন ও মূল্য টেবিল' : 'Product Comparison Table')}
          </h3>
          <p className="text-xs text-blue-200 mt-0.5">
            {lang === 'bn' ? 'আমাদের ল্যাব ও বেঞ্চমার্ক স্কোরের ওপর ভিত্তি করে সাজানো' : 'Ranked based on hands-on benchmarks and value for money'}
          </p>
        </div>
        <div className="hidden sm:flex items-center space-x-1 text-xs text-amber-300 font-medium">
          <Award className="w-4 h-4" />
          <span>{lang === 'bn' ? '২০২৬ শীর্ষ বাছাই' : 'Top 2026 Picks'}</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-semibold">
              <th className="py-3 px-4">{lang === 'bn' ? 'পণ্য' : 'Product'}</th>
              <th className="py-3 px-4">{lang === 'bn' ? 'রেটিং' : 'Rating'}</th>
              <th className="py-3 px-4">{lang === 'bn' ? 'প্রধান সুবিধা' : 'Key Highlight'}</th>
              <th className="py-3 px-4">{lang === 'bn' ? 'মূল্য' : 'Price'}</th>
              <th className="py-3 px-4 text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {products.map((item, idx) => {
              // Same schemaless-jsonb hazard as ProductCard: a string
              // rating ("4.8") makes .toFixed() throw during SSR and 500
              // the post page, so normalise to a number first.
              const itemRatingNum =
                typeof item.rating === 'number'
                  ? item.rating
                  : parseFloat(String(item.rating ?? ''));
              const hasItemRating =
                Number.isFinite(itemRatingNum) && itemRatingNum > 0 && itemRatingNum <= 5;
              return (
              <tr key={item.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white">
                  <div className="flex items-center space-x-3">
                    {item.image_url && (
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div>
                      <div className="font-bold">{item.product_name}</div>
                      {item.badge && (
                        <Badge
                          size="sm"
                          className="mt-0.5 rounded bg-blue-100 px-1.5 py-0.5 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  {hasItemRating ? (
                    <div className="flex items-center space-x-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{itemRatingNum.toFixed(1)}</span>
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="py-4 px-4 text-xs">
                  {item.pros && item.pros[0] ? (
                    <span className="flex items-center text-slate-600 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-500 mr-1 shrink-0" />
                      {item.pros[0]}
                    </span>
                  ) : (
                    item.description?.substring(0, 50) + '...'
                  )}
                </td>
                <td className="py-4 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  {item.price || 'Check link'}
                </td>
                <td className="py-4 px-4 text-right whitespace-nowrap">
                  <a
                    href={item.affiliate_url}
                    target="_blank"
                    rel="nofollow noopener sponsored"
                    className={buttonVariants({ size: 'sm', className: 'h-8 rounded-lg py-1.5' })}
                  >
                    <span>{lang === 'bn' ? 'অফার দেখুন' : 'View Deal'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
