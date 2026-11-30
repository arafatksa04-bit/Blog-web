'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';

// The GA4 Measurement ID is real only when NEXT_PUBLIC_GA_MEASUREMENT_ID
// is set to a genuine ID. The old default 'G-XXXXXXXXXX' made the site load
// a ~447 KB gtag script on every page that recorded nothing.
// Vercel Web Analytics (<Analytics /> below) is separate and always on.
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

const gaId = GA_MEASUREMENT_ID;
const hasRealGaId = !!gaId && gaId !== 'G-XXXXXXXXXX' && /^G-[A-Z0-9]{6,}$/.test(gaId);

export default function AnalyticsTracker() {
  const pathname = usePathname();

  // Track page views on client-side route changes (GA4 only, when configured)
  useEffect(() => {
    if (!hasRealGaId) {
      return;
    }
    if (!pathname || pathname.startsWith('/admin')) {
      return;
    }
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', gaId, {
        page_path: pathname,
        anonymize_ip: true,
      });
    }
  }, [pathname]);

  // Strict policy: Do NOT track or send analytics from /admin, /admin/login, or any admin subpage
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Google Analytics 4 (GA4) Async gtag.js — only when a real ID is set */}
      {hasRealGaId && (
        <>
          {'\n'}
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          />
          {'\n'}
          <script
            id="google-analytics-init"
            dangerouslySetInnerHTML={{
              __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
              anonymize_ip: true,
              send_page_view: true
            });
          `,
            }}
          />
          {'\n'}
        </>
      )}

      {/* Vercel Web Analytics */}
      <Analytics
        beforeSend={(event) => {
          if (event.url.includes('/admin')) {
            return null; // Prevent tracking admin routes
          }
          return event;
        }}
      />
    </>
  );
}
