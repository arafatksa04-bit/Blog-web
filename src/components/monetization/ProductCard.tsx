'use client';

import React from 'react';
import { Star, CheckCircle, XCircle, ExternalLink, Award } from 'lucide-react';
import { AffiliateProduct } from '@/types';
import { useLanguage } from '@/components/LanguageContext';
import { buttonVariants } from '@/components/ui/button';

interface ProductCardProps {
  product: AffiliateProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { lang, t } = useLanguage();

  // Affiliate data comes from a schemaless Supabase jsonb column: a
  // publish payload may store rating as a string ("4.5") instead of a
  // number. Calling .toFixed() on a string throws during SSR and takes
  // the whole post page down with a 500 (reproduced 30 Nov 2026), so
  // normalise here and render no rating badge when it is not a number.
  const ratingNum =
    typeof product.rating === 'number'
      ? product.rating
      : parseFloat(String(product.rating ?? ''));
  const hasRating = Number.isFinite(ratingNum) && ratingNum > 0 && ratingNum <= 5;

  return (
    <div className="my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md hover:shadow-lg transition overflow-hidden">
      {/* Badge Header if exists */}
      {product.badge && (
        <div className="bg-brand-600 px-4 py-1.5 text-white text-xs font-bold flex items-center space-x-1.5">
          <Award className="w-3.5 h-3.5" />
          <span>{product.badge}</span>
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Image & Price */}
          {product.image_url && (
            <div className="w-full md:w-56 shrink-0 flex flex-col items-center">
              <div className="w-full h-44 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image_url}
                  alt={product.product_name}
                  className="w-full h-full object-cover hover:scale-105 transition duration-300"
                />
              </div>
              {product.price && (
                <div className="mt-3 text-center">
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {product.price}
                  </span>
                  {product.network && (
                    <span className="block text-[11px] text-slate-500">
                      via {product.network}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Details */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {product.product_name}
                </h3>
                {hasRating && (
                  <div className="flex items-center space-x-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-lg text-xs font-bold shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{ratingNum.toFixed(1)} / 5</span>
                  </div>
                )}
              </div>

              {product.description && (
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Pros & Cons */}
              {((product.pros && product.pros.length > 0) || (product.cons && product.cons.length > 0)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs">
                  {product.pros && product.pros.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'সুবিধাগুলো' : 'Pros'}
                      </span>
                      <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                        {product.pros.map((pro, i) => (
                          <li key={i} className="flex items-start space-x-1.5">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {product.cons && product.cons.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20">
                      <span className="font-bold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'অসুবিধাগুলো' : 'Cons'}
                      </span>
                      <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                        {product.cons.map((con, i) => (
                          <li key={i} className="flex items-start space-x-1.5">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* CTA Button */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'মূল্য ও স্টক পরিবর্তনশীল' : 'Prices & availability subject to change'}
              </span>
              <a
                href={product.affiliate_url}
                target="_blank"
                rel="nofollow noopener sponsored"
                // Solid brand blue via the Button primitive: the old
                // blue→indigo gradient is banned by the brand rules (audit F-11).
                className={buttonVariants({ className: 'px-5 py-2.5 text-xs shadow-md hover:shadow-lg hover:-translate-y-0.5' })}
              >
                <span>{lang === 'bn' ? 'বর্তমান মূল্য দেখুন' : 'Check Best Price'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
