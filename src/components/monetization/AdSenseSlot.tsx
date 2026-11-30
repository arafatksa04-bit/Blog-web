'use client';

import React, { useEffect } from 'react';
import { isRealAdsenseClientId } from '@/lib/seo';

export type AdSlotType =
  | 'leaderboard'
  | 'in_article'
  | 'in_feed'
  | 'sidebar'
  | 'display'
  | 'footer';

interface AdSenseSlotProps {
  slot: AdSlotType;
  slotId?: string;
  className?: string;
  lazy?: boolean;
}

export default function AdSenseSlot({
  slot,
  slotId = '1234567890',
  className = ''
}: AdSenseSlotProps) {
  const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
  const isLive = isRealAdsenseClientId(adsenseClientId);

  // Safe client-side push to adsbygoogle (real ads only).
  useEffect(() => {
    if (!isLive) return;
    if (typeof window !== 'undefined') {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        // Safe fail
      }
    }
  }, [isLive]);

  // No real AdSense ID yet: render NOTHING.
  // Previously this component rendered a fake "demo ad" (invented Google
  // Cloud / Cursor / NordVPN offers labelled "Ad by Google", with a demo
  // ca-pub ID and brand titles in <h4> before the article H1). That was
  // misleading to readers and to Google, so the demo is gone entirely.
  // Set NEXT_PUBLIC_ADSENSE_CLIENT_ID in Vercel to a real AdSense client ID
  // and real ads appear in these slots.
  if (!isLive) {
    return null;
  }

  // Min-height styles to prevent Cumulative Layout Shift (CLS)
  const minHeightClass =
    slot === 'sidebar'
      ? 'min-h-[260px] sm:min-h-[280px]'
      : slot === 'in_feed'
      ? 'min-h-[160px] sm:min-h-[180px]'
      : slot === 'in_article'
      ? 'min-h-[130px] sm:min-h-[150px]'
      : 'min-h-[100px] sm:min-h-[120px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`my-6 mx-auto w-full max-w-full overflow-hidden transition-all ${className}`}
    >
      <div className={`relative ${minHeightClass}`}>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', textAlign: 'center' }}
          data-ad-client={adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format={slot === 'sidebar' ? 'rectangle' : 'auto'}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
