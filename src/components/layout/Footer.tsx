'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Mail, 
  Send, 
  Check, 
  Bot, 
  ShieldCheck, 
  Heart,
  ExternalLink 
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function Footer() {
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer_newsletter' })
      });
      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setMessage(lang === 'bn' ? 'সফলভাবে সাবস্ক্রাইব করা হয়েছে! ধন্যবাদ।' : 'Subscribed successfully! Welcome aboard.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.message || 'Subscription failed. Try again.');
      }
    } catch (e) {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      {/* Newsletter Section */}
      <div className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900/40 to-slate-950 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold">
            <Mail className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'অর্থভার্স সাপ্তাহিক নিউজলেটার' : 'ArthoVerse Weekly Intelligence'}</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('newsletter_title')}
          </h3>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            {t('newsletter_desc')}
          </p>

          <form onSubmit={handleSubscribe} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label={lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email address'}
              placeholder={t('email_placeholder')}
              required
              className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg transition flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50"
            >
              {status === 'loading' ? (
                <span>...</span>
              ) : status === 'success' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Done</span>
                </>
              ) : (
                <>
                  <span>{t('subscribe')}</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {message && (
            <p className={`text-xs mt-2 ${status === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
              {message}
            </p>
          )}

          <p className="text-[11px] text-slate-500">
            {lang === 'bn'
              ? 'আমরা কখনোই স্প্যাম করি না। আপনি যেকোনো মুহূর্তে এক ক্লিকে আনসাবস্ক্রাইব করতে পারেন।'
              : 'Zero spam. One-click unsubscribe at any time. Respects your privacy.'}
          </p>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center space-x-2.5">
              {/* Real brand mark (public/icon.svg) — was a generic Sparkles. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icon.svg"
                alt="ArthoVerse"
                width={36}
                height={36}
                className="w-9 h-9 rounded-xl shadow-md"
              />
              <span className="font-display text-xl font-bold text-white tracking-tight">
                Artho<span className="text-blue-400">Verse</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed pr-4">
              {lang === 'bn'
                ? 'অর্থভার্স হলো প্রযুক্তি, কৃত্রিম বুদ্ধিমত্তা (AI), হার্ডওয়্যার এবং গুগল অ্যাডসেন্স ও অ্যাফিলিয়েট মনিটাইজেশন বিষয়ক একটি প্রকাশনা প্ল্যাটফর্ম।'
                : 'ArthoVerse publishes practical guides on technology, AI, money online, personal finance, and jobs abroad.'}
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <div className="px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-blue-400" />
                <span>Muse Agent Ready</span>
              </div>
              <Link href="/affiliate-disclosure" className="px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5 hover:text-white transition">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Affiliate Disclosure</span>
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              {t('categories')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/category/technology-ai" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'এআই ও প্রযুক্তি' : 'AI & Tech'}
                </Link>
              </li>
              <li>
                <Link href="/category/make-money-online" className="text-emerald-400 hover:text-emerald-300 font-medium transition">
                  {lang === 'bn' ? 'অনলাইন আয়' : 'Make Money Online'}
                </Link>
              </li>
              <li>
                <Link href="/category/jobs-abroad-visa" className="text-pink-400 hover:text-pink-300 font-medium transition">
                  {lang === 'bn' ? 'বিদেশে চাকরি ও ভিসা' : 'Jobs Abroad & Visas'}
                </Link>
              </li>
              <li>
                <Link href="/category/gadgets-hardware" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'গ্যাজেট ও রিভিউ' : 'Gadgets & Reviews'}
                </Link>
              </li>
              <li>
                <Link href="/category/personal-finance" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'ব্যক্তিগত অর্থায়ন' : 'Personal Finance'}
                </Link>
              </li>
              <li>
                <Link href="/category/business-side-hustles" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'ব্যবসা ও সাইড হাসল' : 'Business & Side Hustles'}
                </Link>
              </li>
              <li>
                <Link href="/category/education-skills" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'শিক্ষা ও দক্ষতা' : 'Education & Skills'}
                </Link>
              </li>
              <li>
                <Link href="/category/health-lifestyle" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'স্বাস্থ্য ও জীবনযাপন' : 'Health & Lifestyle'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Platform & Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/blog" className="text-slate-400 hover:text-white transition">
                  {lang === 'bn' ? 'সকল ব্লগ পোস্ট' : 'All Blog Posts'}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-400 hover:text-white transition">
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition">
                  {t('contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Monetization Disclosures */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Transparency & Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/affiliate-disclosure" className="text-amber-400/90 hover:text-amber-300 font-medium transition">
                  {t('affiliate_disclosure')}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-400 hover:text-white transition">
                  {t('privacy_policy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-400 hover:text-white transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="text-slate-400 hover:text-white transition font-mono">
                  sitemap.xml
                </Link>
              </li>
              <li>
                <Link href="/robots.txt" className="text-slate-400 hover:text-white transition font-mono">
                  robots.txt
                </Link>
              </li>
              <li>
                <Link href="/feed.xml" className="text-slate-400 hover:text-white transition font-mono">
                  RSS feed
                </Link>
              </li>
              <li>
                <Link href="/llms.txt" className="text-slate-400 hover:text-white transition font-mono">
                  llms.txt (AI Feeds)
                </Link>
              </li>
              <li>
                <Link href="/llms-full.txt" className="text-slate-400 hover:text-white transition font-mono">
                  llms-full.txt
                </Link>
              </li>
              <li>
                <Link href="/ai.txt" className="text-slate-400 hover:text-white transition font-mono">
                  ai.txt
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            © 2026 ArthoVerse. All rights reserved. Engineered for high performance & monetization.
          </p>
          <div className="flex items-center space-x-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for Bengali & Global Readers</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
