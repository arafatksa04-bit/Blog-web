'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Search, 
  Globe, 
  Menu, 
  X, 
  Flame, 
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { Category } from '@/types';

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [latestTitle, setLatestTitle] = useState('');
  const [isDark, setIsDark] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Reflect the class the theme-init script set before paint.
    setIsDark(document.documentElement.classList.contains('dark'));
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setCategories(data.data);
        }
      })
      .catch(() => {});
    // Ticker shows the newest published post, not a frozen claim.
    fetch('/api/posts?limit=1')
      .then((res) => res.json())
      .then((data) => {
        const first = Array.isArray(data.data) ? data.data[0] : null;
        if (first?.title) setLatestTitle(first.title);
      })
      .catch(() => {});
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('arthoverse-theme', next ? 'dark' : 'light');
    } catch {
      /* storage unavailable — theme still applies for this visit */
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'bn' : 'en';
    setLang(nextLang);
  };

  return (
    <>
      {/* Top Banner / Ticker */}
      <div className="bg-slate-950 border-b border-slate-800 text-slate-300 text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1 text-amber-400 font-semibold uppercase text-[10px] tracking-wider bg-amber-400/10 px-2 py-0.5 rounded">
              <Flame className="w-3 h-3" />
              <span>{lang === 'bn' ? 'ট্রেন্ডিং ২০২৬' : 'Trending 2026'}</span>
            </span>
            <span className="text-slate-400 truncate">
              {latestTitle ||
                (lang === 'bn'
                  ? 'এআই ল্যাপটপ এবং অ্যাডসেন্স অপটিমাইজেশন গাইডলাইন প্রকাশিত হয়েছে'
                  : 'Latest guides on money, tech & jobs abroad')}
            </span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <Link href="/affiliate-disclosure" className="text-slate-400 hover:text-white">
              {t('affiliate_disclosure')}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-2.5">
                {/* Real brand mark (public/icon.svg) — previously a generic
                    Lucide Sparkles that matched nothing in the brand. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon.svg"
                  alt="ArthoVerse"
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-xl shadow-md shadow-blue-500/20"
                />
                <div>
                  <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Artho<span className="text-blue-600 dark:text-blue-400">Verse</span>
                  </span>
                  <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 -mt-1">
                    Make Money • Tech • Jobs &amp; Life
                  </span>
                </div>
              </Link>

              {/* Desktop Nav Links */}
              <nav className="hidden lg:flex items-center space-x-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                <Link
                  href="/"
                  className={`px-3 py-2 rounded-lg transition ${
                    pathname === '/' ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40' : 'hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {t('home')}
                </Link>
                <Link
                  href="/blog"
                  className={`px-3 py-2 rounded-lg transition ${
                    pathname === '/blog' ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40' : 'hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {t('blog')}
                </Link>

                {/* Categories Dropdown — keyboard-accessible (F-02).
                    Was hover-only: no aria-expanded, no focus-within, so
                    keyboard and touch users could never open it. Now the
                    button toggles with aria-expanded, the panel also opens
                    on focus-within, Escape closes it, and focus leaving
                    the whole dropdown closes it. Layout/links/copy
                    unchanged. */}
                <div
                  className="relative group"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      setCatMenuOpen(false);
                    }
                  }}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={catMenuOpen}
                    onClick={() => setCatMenuOpen((open) => !open)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setCatMenuOpen(false);
                    }}
                    className="px-3 py-2 rounded-lg hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
                  >
                    <span>{t('categories')}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition duration-200 ${
                        catMenuOpen ? 'rotate-180' : 'group-hover:rotate-180'
                      }`}
                    />
                  </button>
                  <div
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setCatMenuOpen(false);
                    }}
                    className={`absolute top-full left-0 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-2 transition duration-150 z-50 ${
                      catMenuOpen
                        ? 'opacity-100 visible'
                        : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible'
                    }`}
                  >
                    {categories.length > 0 ? (
                      categories.map((c) => (
                        <Link
                          key={c.id}
                          href={`/category/${c.slug}`}
                          onClick={() => setCatMenuOpen(false)}
                          className="px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-slate-700 dark:text-slate-300"
                        >
                          <span>{lang === 'bn' ? c.name_bn || c.name : c.name}</span>
                          <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            {c.post_count || 0}
                          </span>
                        </Link>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-xs text-slate-400">Loading categories...</div>
                    )}
                  </div>
                </div>

                <Link
                  href="/category/make-money-online"
                  className="px-3 py-2 rounded-lg hover:text-blue-500 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  {lang === 'bn' ? 'অনলাইন আয়' : 'Make Money'}
                </Link>
                <Link
                  href="/category/jobs-abroad-visa"
                  className="px-3 py-2 rounded-lg hover:text-blue-500 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  {lang === 'bn' ? 'বিদেশে চাকরি' : 'Jobs Abroad'}
                </Link>
              </nav>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3">
              {/* Theme Toggle (light/dark) — previously no toggle existed
                  and dark mode never worked (see layout.tsx theme-init). */}
              <button
                onClick={toggleTheme}
                className="p-2 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              {/* Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"
                title={t('search')}
                aria-label={t('search')}
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Language Switcher Button (EN <-> BN) */}
              <button
                onClick={toggleLanguage}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-50 dark:bg-slate-800/60 shadow-xs transition"
                title="Switch between English and বাংলা"
              >
                <Globe className="w-3.5 h-3.5 text-blue-500" />
                <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 dark:text-slate-400 lg:hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-3">
            <nav className="flex flex-col space-y-1 text-sm font-medium">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('home')}
              </Link>
              <Link
                href="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('blog')}
              </Link>
              <div className="pt-2 pb-1 px-3 text-xs font-bold text-slate-400 uppercase">
                {t('categories')}
              </div>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-5 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-blue-500"
                >
                  {lang === 'bn' ? c.name_bn || c.name : c.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Global Search Modal Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-500" />
                <span>{t('search')}</span>
              </h3>
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={lang === 'bn' ? 'নিবন্ধ খুঁজুন' : 'Search articles'}
                  placeholder={lang === 'bn' ? 'ল্যাপটপ, এআই মডেল, অ্যাডসেন্স টিপস খুঁজুন...' : 'Search laptops, AI models, AdSense blueprints, gadgets...'}
                  className="w-full pl-11 pr-24 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-blue-500 dark:text-white"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition"
                >
                  {t('search')}
                </button>
              </div>
            </form>

            <div className="mt-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                {lang === 'bn' ? 'জনপ্রিয় অনুসন্ধান' : 'Popular Searches'}
              </span>
              <div className="flex flex-wrap gap-2">
                {['Earn Money Online', 'AdSense High CPC', 'Sony WH-1000XM5', 'Cursor AI Pro', 'Affiliate Blueprint'].map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      router.push(`/search?q=${encodeURIComponent(term)}`);
                      setSearchOpen(false);
                    }}
                    className="text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-slate-700 dark:text-slate-300 rounded-lg transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
