'use client';

import React from 'react';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageContext';

export default function AffiliateDisclosure({ className = '' }: { className?: string }) {
  const { lang, t } = useLanguage();

  return (
    <div className={`p-3.5 my-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-slate-700 dark:text-slate-300 text-xs flex items-start space-x-3 ${className}`}>
      <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="leading-relaxed">
          <strong className="font-semibold text-amber-700 dark:text-amber-400 mr-1">
            {lang === 'bn' ? 'অধিভুক্তি প্রকাশের বিজ্ঞপ্তি (FTC Disclosure):' : 'Affiliate Disclosure:'}
          </strong>
          {t('affiliate_notice')}
        </p>
        <div className="mt-1">
          <Link
            href="/affiliate-disclosure"
            className="text-[11px] text-amber-700 dark:text-amber-400 font-medium underline hover:text-amber-600 inline-flex items-center gap-1"
          >
            {lang === 'bn' ? 'আমাদের প্রকাশ নীতি সম্পূর্ণ পড়ুন' : 'Read our full Affiliate Policy'}
            <ExternalLink className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
