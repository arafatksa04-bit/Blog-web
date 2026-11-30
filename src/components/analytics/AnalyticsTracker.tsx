'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';

// Clearly marked placeholder for Google Analytics 4 Measurement ID
// The site owner can replace this via the NEXT_PUBLIC_GA_MEASUREMENT_ID environment variable
// or in the Supabase site_config settings table.
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX';

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const gaId = GA_MEASUREMENT_ID;

  // Track page views on client-side route changes
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) {
      return;
    }
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('config', gaId, {
        page_path: pathname,
        anonymize_ip: true,
      });
    }
  }, [pathname, gaId]);

  // Strict policy: Do NOT track or send analytics from /admin, /admin/login, or any admin subpage
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Google Analytics 4 (GA4) Async gtag.js */}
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
