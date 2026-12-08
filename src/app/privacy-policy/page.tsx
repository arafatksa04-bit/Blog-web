import React from 'react';
import { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy & Cookie Disclosures',
  description: 'Official privacy policy for ArthoVerse covering Google Analytics 4, Vercel Web Analytics, Google AdSense cookies, and visitor privacy protections.',
  alternates: {
    canonical: 'https://arthoverse.vercel.app/privacy-policy',
    languages: { en: 'https://arthoverse.vercel.app/privacy-policy', 'x-default': 'https://arthoverse.vercel.app/privacy-policy' }
  }
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-blue-500/10 border border-blue-500/20 p-8 sm:p-10 mb-10">
          <div className="flex items-center space-x-3 text-blue-600 dark:text-blue-400 font-bold mb-3">
            <ShieldCheck className="w-6 h-6" />
            <span className="uppercase text-xs tracking-wider">Privacy & Trust</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Privacy Policy
          </h1>
          <p className="mt-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            Effective Date: 2026. This Privacy Policy details how ArthoVerse collects, uses, and safeguards information when you visit our publication.
          </p>
        </div>

        <div className="article-prose space-y-6">
          <h2>1. Log Files and Web Analytics</h2>
          <p>
            Like most standard website servers, ArthoVerse utilizes server log files and privacy-first analytics to understand aggregate traffic patterns and improve editorial quality. This includes internet protocol (IP) addresses, browser type, internet service provider (ISP), referring/exit pages, platform type, date/time stamp, and broad geographic regions (countries and cities).
          </p>

          <h2>2. Google Analytics 4 (GA4) and Vercel Web Analytics</h2>
          <p>
            To monitor daily visitor counts, content popularity, and geographical distribution without compromising personal privacy, ArthoVerse utilizes:
          </p>
          <ul>
            <li>
              <strong>Google Analytics 4 (GA4):</strong> We load the standard <code>gtag.js</code> tracking snippet on public pages with IP anonymization enabled by default (<code>anonymize_ip: true</code>). We do not pass personally identifiable information (PII) such as user names, email addresses, or physical street addresses to Google Analytics. You can opt out of Google Analytics across all websites by installing the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Google Analytics Opt-out Browser Add-on</a>.
            </li>
            <li>
              <strong>Vercel Web Analytics:</strong> Privacy-friendly first-party web analytics that record page views, device types, and top visitor countries without storing persistent cookies or tracking individual users across websites.
            </li>
            <li>
              <strong>Administrative Page Exclusion:</strong> Analytics tracking scripts are strictly disabled across all administrative routes (<code>/admin</code>, <code>/admin/login</code>, and internal dashboards) to preserve sensitive operational privacy.
            </li>
            <li>
              <strong>First-party post view counts:</strong> Post view counts are stored as an anonymous per-post total; a salted hash of your IP address and browser is kept for up to 24 hours only to avoid counting the same reader twice, and is never used to identify you.
            </li>
          </ul>

          <h2>3. Cookies and Local Preferences</h2>
          <p>
            A cookie is a small piece of data stored on your device. We use first-party local storage and session cookies exclusively to remember language choices (English vs. Bengali) and local dark/light theme reading preferences.
          </p>

          <h2>4. Google AdSense and DoubleClick DART Cookies</h2>
          <p>
            Google, as a third-party advertising vendor, uses cookies to serve contextual advertisements on ArthoVerse. Google&apos;s use of the DART cookie enables it to serve ads based on visits to this and other websites across the Internet.
          </p>
          <ul>
            <li>Third-party advertising networks use cookies to measure ad performance and contextual relevance.</li>
            <li>Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</li>
          </ul>

          <h2>5. Affiliate Tracking Disclosures</h2>
          <p>
            When you click an affiliate referral link to a merchant (such as Amazon, Cursor, or software vendors), the merchant places a cookie on your browser to recognize that you were referred by ArthoVerse. These cookies have variable lifespans (typically 24 hours to 90 days) and do not store personally identifiable data.
          </p>

          <h2>6. Newsletter Subscriptions</h2>
          <p>
            When you subscribe to the ArthoVerse Weekly Intelligence newsletter, your email address is stored securely solely for delivering editorial roundups and hardware deal alerts. We will never sell, lease, or rent your email address to third-party marketing companies. You may unsubscribe at any time with a single click.
          </p>

          <h2>7. GDPR, CCPA, and User Rights</h2>
          <p>
            Depending on your jurisdiction (such as the European Economic Area or California), you may have the right to request access to, rectification of, or erasure of any personal data we hold. You can reach out directly via our <Link href="/contact" className="text-blue-600 underline">contact page</Link> or email <code>legal@arthoverse.com</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
