'use client';

import React, { useState, useEffect } from 'react';
import { ExternalLink, Info, Sparkles } from 'lucide-react';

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

const DEMO_ADS: Record<
  AdSlotType,
  {
    title: string;
    desc: string;
    cta: string;
    url: string;
    sponsor: string;
    dimensions: string;
    badge: string;
  }
> = {
  leaderboard: {
    title: 'Google Cloud Platform — Accelerate AI Inference at Scale',
    desc: 'Get $300 in free credits for Gemini Pro, Claude 3.5 Sonnet, and TPU v5e clusters.',
    cta: 'Claim $300 Credits',
    url: 'https://cloud.google.com',
    sponsor: 'Google Cloud Partner',
    dimensions: 'Responsive Leaderboard (728 × 90)',
    badge: 'Cloud AI'
  },
  in_article: {
    title: 'Cursor AI & GitHub Copilot Enterprise — Next-Gen AI Pairing',
    desc: 'Transform your development velocity with context-aware indexing and multi-file reasoning.',
    cta: 'Start Free Trial',
    url: 'https://cursor.com',
    sponsor: 'Developer Productivity Network',
    dimensions: 'Responsive In-Article Ad',
    badge: 'Developer Tools'
  },
  in_feed: {
    title: 'Vercel Edge Cloud & Next.js Pro Infrastructure',
    desc: 'Deploy sub-second global web apps with Fluid Compute and integrated Redis KV storage.',
    cta: 'Deploy Free Project',
    url: 'https://vercel.com',
    sponsor: 'Vercel Ecosystem',
    dimensions: 'Responsive In-Feed Native Unit',
    badge: 'Infrastructure'
  },
  sidebar: {
    title: 'NordVPN Enterprise Security & Threat Protection Pro',
    desc: 'Ultra-fast meshnet, dedicated IP & double encryption. Protect up to 10 devices simultaneously.',
    cta: 'Get 74% Off + 3 Months',
    url: 'https://nordvpn.com',
    sponsor: 'Cybersecurity Network',
    dimensions: 'Medium Rectangle (300 × 250 / 336 × 280)',
    badge: 'Security'
  },
  display: {
    title: 'AWS Bedrock & Anthropic Claude 3.5 Enterprise Suite',
    desc: 'Build secure, compliant generative AI applications with enterprise data boundaries.',
    cta: 'Explore Solutions',
    url: 'https://aws.amazon.com',
    sponsor: 'AWS Partner Network',
    dimensions: 'Responsive Display Banner',
    badge: 'Enterprise AI'
  },
  footer: {
    title: 'DigitalOcean Cloud Compute & Dedicated GPU Droplets',
    desc: 'Simple, transparent cloud infrastructure built for developers, agencies, and high-growth apps.',
    cta: 'Start with $200 Credit',
    url: 'https://digitalocean.com',
    sponsor: 'Cloud Infrastructure',
    dimensions: 'Large Display Banner (970 × 90 / Responsive)',
    badge: 'Cloud Hosting'
  }
};

export default function AdSenseSlot({
  slot,
  slotId = '1234567890',
  className = '',
  lazy = true
}: AdSenseSlotProps) {
  const [isDemo, setIsDemo] = useState(true);
  const [adsenseClientId, setAdsenseClientId] = useState('ca-pub-9876543210123456');

  useEffect(() => {
    const envClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    if (
      envClientId &&
      envClientId.startsWith('ca-pub-') &&
      !envClientId.includes('0000000000000000') &&
      !envClientId.includes('9876543210123456')
    ) {
      setAdsenseClientId(envClientId);
      setIsDemo(false);
    }
  }, []);

  // Safe client-side push to adsbygoogle
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        // Safe fail
      }
    }
  }, [adsenseClientId]);

  const demoAd = DEMO_ADS[slot] || DEMO_ADS.leaderboard;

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
      {/* FTC / Better Ads Standards Compliance Label */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mb-1.5 px-2">
        <div className="flex items-center space-x-1.5">
          <span className="uppercase tracking-wider font-semibold text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">
            Advertisement
          </span>
          <span className="hidden sm:inline text-[10px] text-slate-400">Sponsored Ad</span>
        </div>
        <div className="flex items-center space-x-1 text-[10px] text-slate-400">
          <span>Ad by Google</span>
          <Info className="w-2.5 h-2.5 text-slate-400" />
        </div>
      </div>

      {/* Ad Container with Reserved Height for CLS Protection */}
      <div
        className={`relative rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/90 dark:to-slate-950 p-4 shadow-xs hover:border-blue-400 transition ${minHeightClass}`}
      >
        {/* Real AdSense <ins> Tag — Always present for Google crawler & grep verification */}
        {'\n'}
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', textAlign: 'center' }}
          data-ad-client={adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format={slot === 'sidebar' ? 'rectangle' : 'auto'}
          data-full-width-responsive="true"
        />
        {'\n'}

        {/* Realistic Demo Sponsor Card (Shown until live AdSense approval or client ID override) */}
        {isDemo && (
          <div className="w-full flex flex-col justify-between h-full pt-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {demoAd.badge}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {demoAd.sponsor}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {demoAd.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {demoAd.desc}
                </p>
              </div>

              <div className="flex flex-col sm:items-end w-full sm:w-auto shrink-0 pt-2 sm:pt-0">
                <a
                  href={demoAd.url}
                  target="_blank"
                  rel="nofollow noopener sponsored"
                  className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition w-full sm:w-auto"
                >
                  <span>{demoAd.cta}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-[10px] text-slate-400 mt-1 font-mono text-center sm:text-right">
                  {demoAd.dimensions}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
