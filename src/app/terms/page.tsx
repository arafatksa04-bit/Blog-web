import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { ShieldCheck, FileText, ChevronRight, Lock, Scale } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions for accessing and utilizing ArthoVerse guides, reviews, and API services.',
  alternates: {
    canonical: 'https://arthoverse.vercel.app/terms',
    languages: { en: 'https://arthoverse.vercel.app/terms', 'x-default': 'https://arthoverse.vercel.app/terms' }
  }
};

export default function TermsPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-xs text-slate-500 mb-6">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 dark:text-white font-semibold">Terms of Service</span>
        </nav>

        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-8 mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-semibold mb-3">
            <Scale className="w-3.5 h-3.5" />
            <span>Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: November 25, 2026. Effective immediately for all visitors and programmatic API clients.
          </p>
        </div>

        {/* Content */}
        <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed space-y-6">
          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
            <p className="text-slate-600 dark:text-slate-300">
              By accessing ArthoVerse (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Site&rdquo;) at arthoverse.vercel.app or using our programmatic REST endpoints, you agree to comply with and be bound by these Terms of Service. If you disagree with any part of these terms, please discontinue your use of the Site immediately.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Editorial & Educational Disclaimer</h2>
            <p className="text-slate-600 dark:text-slate-300">
              All content published on ArthoVerse—including articles regarding Google AdSense optimization, affiliate marketing, software tools, personal finance, and international job and visa guidance—is provided solely for educational and informational purposes. While our guides are backed by verified data points and real-world experiments (including 1,200+ job applications), results may vary depending on individual credentials, market conditions, and regulatory changes.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Commercial Affiliations & Advertising</h2>
            <p className="text-slate-600 dark:text-slate-300">
              ArthoVerse participates in affiliate marketing programs, including Amazon Associates and SaaS developer referral networks. When you purchase products or services through our tracked affiliate links, we may receive an affiliate commission at zero additional cost to you. We display clear disclosures on all commercial review pages in full compliance with FTC and international consumer transparency guidelines. Google AdSense and third-party advertising partners serve contextual advertisements in designated units.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. API Access & Usage Policies</h2>
            <p className="text-slate-600 dark:text-slate-300">
              Access to our authenticated Muse AI REST endpoints (<code>/api/posts</code>, <code>/api/media/upload</code>) requires a valid, active <code>X-API-KEY</code> header. API clients agree to avoid malicious payloads, denial-of-service attempts, or unauthorized scraping of draft assets. We reserve the right to revoke API tokens violating security protocols.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Intellectual Property Rights</h2>
            <p className="text-slate-600 dark:text-slate-300">
              All text, graphic assets, proprietary benchmark tables, and bilingual translation dictionaries published on ArthoVerse are the intellectual property of ArthoVerse and its authorized contributors, protected by international copyright laws.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">6. Contact Information</h2>
            <p className="text-slate-600 dark:text-slate-300">
              For inquiries regarding these Terms of Service or editorial partnerships, please visit our <Link href="/contact" className="text-blue-500 underline font-medium">Contact Page</Link> or email <code>legal@arthoverse.com</code>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
