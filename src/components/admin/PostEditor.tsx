'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Save, 
  ArrowLeft, 
  Eye, 
  Sparkles, 
  Upload, 
  Trash2, 
  Plus, 
  Check, 
  Heading1, 
  Heading2, 
  Bold, 
  Italic, 
  List, 
  Quote, 
  Code, 
  Link as LinkIcon, 
  DollarSign, 
  AlertCircle,
  HelpCircle,
  Globe
} from 'lucide-react';
import { Post, Category, AffiliateProduct } from '@/types';
import { generateSlug, calculateReadingTime } from '@/lib/utils';

interface PostEditorProps {
  initialPost?: Partial<Post>;
  categories: Category[];
  isEdit?: boolean;
}

export default function PostEditor({
  initialPost,
  categories,
  isEdit = false
}: PostEditorProps) {
  const router = useRouter();

  const [activeLangTab, setActiveLangTab] = useState<'en' | 'bn'>('en');
  const [activeSection, setActiveSection] = useState<'content' | 'seo' | 'monetization'>('content');

  // Form states
  const [title, setTitle] = useState(initialPost?.title || '');
  const [titleBn, setTitleBn] = useState(initialPost?.title_bn || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [content, setContent] = useState(initialPost?.content || '');
  const [contentBn, setContentBn] = useState(initialPost?.content_bn || '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [excerptBn, setExcerptBn] = useState(initialPost?.excerpt_bn || '');
  const [categoryId, setCategoryId] = useState(initialPost?.category_id || (categories[0]?.id || ''));
  const [tagsInput, setTagsInput] = useState((initialPost?.tags || []).join(', '));
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>(initialPost?.status || 'published');
  const [scheduledFor, setScheduledFor] = useState(initialPost?.scheduled_for || '');
  const [language, setLanguage] = useState<'en' | 'bn' | 'both'>(initialPost?.language || 'both');
  const [featuredImage, setFeaturedImage] = useState(
    initialPost?.featured_image || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80'
  );
  const [altText, setAltText] = useState(initialPost?.alt_text || '');
  const [authorName, setAuthorName] = useState(initialPost?.author_name || 'Editorial Team');
  const [isFeatured, setIsFeatured] = useState(Boolean(initialPost?.is_featured));
  const [isTrending, setIsTrending] = useState(Boolean(initialPost?.is_trending));

  // SEO states
  const [seoTitle, setSeoTitle] = useState(initialPost?.seo_title || '');
  const [metaDescription, setMetaDescription] = useState(initialPost?.meta_description || '');
  const [focusKeyword, setFocusKeyword] = useState(initialPost?.focus_keyword || '');
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.canonical_url || '');
  const [schemaType, setSchemaType] = useState<'Article' | 'Review' | 'FAQ'>(
    (initialPost?.schema_type as any) || 'Article'
  );

  // Monetization states
  const [affiliateDisclosure, setAffiliateDisclosure] = useState(initialPost?.affiliate_disclosure !== false);
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateProduct[]>(initialPost?.affiliate_links || []);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto-generate slug if blank
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit && !slug) {
      setSlug(generateSlug(val));
    }
    if (!seoTitle) {
      setSeoTitle(`${val} | ArthoVerse`);
    }
  };

  // Quick formatting insert
  const insertFormatting = (tagOpen: string, tagClose: string = '') => {
    const isBn = activeLangTab === 'bn';
    const current = isBn ? contentBn : content;
    const newContent = `${current}\n${tagOpen}${tagClose}\n`;
    if (isBn) setContentBn(newContent);
    else setContent(newContent);
  };

  // Image upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'x-admin-key': 'secret-admin-session-token-2026' },
        body: formData
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFeaturedImage(data.url);
        setMessage({ type: 'success', text: 'Image uploaded successfully!' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to upload image.' });
    } finally {
      setUploadingImage(false);
    }
  };

  // Affiliate link helpers — new items start EMPTY. Previously every new
  // item was prefilled with rating 4.8, price $99.00, pros/cons and a
  // "Recommended" badge; saving without changing them emitted a fabricated
  // 4.8 reviewRating + $99 Offer in the Review JSON-LD. Nothing is
  // claimed here until the editor enters real product data.
  const addAffiliateItem = () => {
    setAffiliateLinks([
      ...affiliateLinks,
      {
        id: `aff-${Date.now()}`,
        product_name: '',
        affiliate_url: '',
        price: '',
        rating: undefined,
        badge: '',
        pros: [],
        cons: []
      }
    ]);
  };

  const removeAffiliateItem = (idx: number) => {
    const updated = [...affiliateLinks];
    updated.splice(idx, 1);
    setAffiliateLinks(updated);
  };

  const updateAffiliateItem = (idx: number, field: keyof AffiliateProduct, value: any) => {
    const updated = [...affiliateLinks];
    updated[idx] = { ...updated[idx], [field]: value };
    setAffiliateLinks(updated);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setMessage({ type: 'error', text: 'Title is required' });
      return;
    }

    setSaving(true);
    setMessage(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title,
      title_bn: titleBn,
      slug: slug ? generateSlug(slug) : generateSlug(title),
      content,
      content_bn: contentBn,
      excerpt: excerpt || content.substring(0, 160).replace(/<[^>]*>?/gm, ''),
      excerpt_bn: excerptBn,
      category_id: categoryId,
      tags,
      status,
      scheduled_for: status === 'scheduled' ? scheduledFor : undefined,
      language,
      featured_image: featuredImage,
      alt_text: altText || title,
      author_name: authorName,
      is_featured: isFeatured,
      is_trending: isTrending,
      seo_title: seoTitle || title,
      meta_description: metaDescription || excerpt,
      focus_keyword: focusKeyword,
      canonical_url: canonicalUrl,
      schema_type: schemaType,
      affiliate_disclosure: affiliateDisclosure,
      affiliate_links: affiliateLinks
    };

    try {
      const url = isEdit && initialPost?.id ? `/api/posts/${initialPost.id}` : '/api/posts';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': 'secret-admin-session-token-2026'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: isEdit ? 'Post updated successfully!' : 'Post published successfully!' });
        setTimeout(() => {
          router.push('/admin/posts');
        }, 800);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to save post' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-20">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/posts"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">
              {isEdit ? 'Edit Article' : 'Compose New Article'}
            </h1>
            <p className="text-xs text-slate-400">
              SEO optimization, Bengali translation, and AdSense/affiliate tags
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {slug && (
            <Link
              href={`/blog/${slug}`}
              target="_blank"
              className="px-3 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition flex items-center space-x-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </Link>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center space-x-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : isEdit ? 'Update Article' : 'Publish Article'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center space-x-2 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}
        >
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Editor Sub-Navigation */}
      <div className="flex space-x-2 border-b border-slate-800">
        {[
          { id: 'content', label: '1. Content & Bilingual' },
          { id: 'seo', label: '2. SEO & Schema Markup' },
          { id: 'monetization', label: '3. Affiliate & AdSense' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id as any)}
            className={`pb-3 px-4 text-xs font-bold transition border-b-2 ${
              activeSection === tab.id
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: CONTENT */}
      {activeSection === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Editing Area (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Language Tab Switcher */}
            <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800 w-fit">
              <button
                type="button"
                onClick={() => setActiveLangTab('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeLangTab === 'en'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                English Version
              </button>
              <button
                type="button"
                onClick={() => setActiveLangTab('bn')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeLangTab === 'bn'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                বাংলা সংস্করণ (Bengali)
              </button>
            </div>

            {/* Title Input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {activeLangTab === 'en' ? 'Article Title (English) *' : 'আর্টিকেল শিরোনাম (বাংলা) *'}
              </label>
              {activeLangTab === 'en' ? (
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Best AI Laptops in 2026: Benchmark and Performance Review"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-base font-bold text-white focus:outline-none focus:border-blue-500"
                />
              ) : (
                <input
                  type="text"
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  placeholder="যেমন: ২০২৬ সালের সেরা ৫টি এআই ল্যাপটপ রিভিউ"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-base font-bold text-white focus:outline-none focus:border-indigo-500 font-bengali"
                />
              )}
            </div>

            {/* Slug */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-400">
                  URL Slug (Supports Bengali Unicode & Latin characters)
                </label>
                <button
                  type="button"
                  onClick={() => setSlug(generateSlug(title))}
                  className="text-[11px] text-blue-400 hover:underline"
                >
                  Auto-generate from title
                </button>
              </div>
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-400">
                <span>/blog/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(generateSlug(e.target.value))}
                  className="flex-1 bg-transparent text-blue-300 outline-none ml-1"
                />
              </div>
            </div>

            {/* Formatting Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-900 border border-slate-800 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => insertFormatting('<h2>', '</h2>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-bold"
                title="Heading 2"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('<h3>', '</h3>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-bold"
                title="Heading 3"
              >
                H3
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('<strong>', '</strong>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('<em>', '</em>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n</ul>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                title="Bullet List"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('<blockquote>', '</blockquote>')}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                title="Quote"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>

              <span className="w-px h-5 bg-slate-700 mx-1" />

              <button
                type="button"
                onClick={() =>
                  insertFormatting(
                    '<div class="my-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">\n  <h4 class="font-bold text-blue-400">Key Highlight</h4>\n  <p>Your benchmark findings or affiliate CTA...</p>\n</div>'
                  )
                }
                className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded text-[11px] font-semibold"
                title="Insert Callout Card"
              >
                + Callout Box
              </button>

              <button
                type="button"
                onClick={() =>
                  insertFormatting(
                    '<!-- Google AdSense In-Article Slot -->\n<div class="my-6 p-4 bg-slate-900 border border-dashed border-slate-700 rounded-xl text-center text-xs text-slate-400">\n  [AdSense In-Article Ad Slot]\n</div>'
                  )
                }
                className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black rounded text-[11px] font-semibold"
                title="Insert AdSense Slot"
              >
                + Ad Slot
              </button>
            </div>

            {/* Rich Content Textarea */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {activeLangTab === 'en' ? 'Article Body (HTML/Markdown)' : 'মূল কনটেন্ট (বাংলায় HTML/Markdown)'}
              </label>
              {activeLangTab === 'en' ? (
                <textarea
                  rows={16}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="<h2>Introduction</h2><p>Write your detailed technical analysis...</p>"
                  className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              ) : (
                <textarea
                  rows={16}
                  value={contentBn}
                  onChange={(e) => setContentBn(e.target.value)}
                  placeholder="<h2>ভূমিকা</h2><p>এখানে বাংলায় বিস্তারিত পর্যালোচনা লিখুন...</p>"
                  className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-bengali"
                />
              )}
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {activeLangTab === 'en' ? 'Excerpt / Summary' : 'সংক্ষিপ্ত সারাংশ (বাংলায়)'}
              </label>
              {activeLangTab === 'en' ? (
                <textarea
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Short teaser shown in cards and RSS feeds..."
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                />
              ) : (
                <textarea
                  rows={3}
                  value={excerptBn}
                  onChange={(e) => setExcerptBn(e.target.value)}
                  placeholder="বাংলা কার্ড ও প্রিভিউয়ের জন্য সংক্ষিপ্ত অংশ..."
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-bengali"
                />
              )}
            </div>
          </div>

          {/* Right Sidebar: Meta & Publishing (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Publishing Settings */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                Publishing Controls
              </h3>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>

              {status === 'scheduled' && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Scheduled Publish Date
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Language Target
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                >
                  <option value="both">Bilingual (Both English & বাংলা)</option>
                  <option value="en">English Only</option>
                  <option value="bn">বাংলা (Bengali Only)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="AI, Hardware, M4, AdSense"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-800">
                <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
                  />
                  <span>Feature on Hero Slider</span>
                </label>

                <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTrending}
                    onChange={(e) => setIsTrending(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-rose-600 focus:ring-0"
                  />
                  <span>Mark as Trending Hot</span>
                </label>
              </div>
            </div>

            {/* Featured Image Box */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                Featured Image
              </h3>

              <div className="w-full h-36 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredImage}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Image URL
                </label>
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Or Upload Local Image
                </label>
                <label className="w-full flex items-center justify-center space-x-2 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? 'Uploading...' : 'Choose File'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Image Alt Text (SEO)
                </label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Descriptive keywords for Google Image index"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: SEO & SCHEMA */}
      {activeSection === 'seo' && (
        <div className="max-w-3xl space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <h3 className="font-bold text-white text-base">Search Engine Optimization (SEO)</h3>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Focus Keyword
                </label>
                <span className="text-[11px] text-slate-500">Target search phrase</span>
              </div>
              <input
                type="text"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="e.g. best AI laptops 2026"
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  SEO Title Tag
                </label>
                <span className={`text-[11px] ${seoTitle.length > 60 ? 'text-amber-400' : 'text-slate-500'}`}>
                  {seoTitle.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Title that appears in Google SERPs..."
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Meta Description
                </label>
                <span className={`text-[11px] ${metaDescription.length > 160 ? 'text-amber-400' : 'text-slate-500'}`}>
                  {metaDescription.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Google search snippet description..."
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Schema.org Structured Data Type
              </label>
              <select
                value={schemaType}
                onChange={(e) => setSchemaType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              >
                <option value="Article">Article (Standard Tech Editorial)</option>
                <option value="Review">Review (Buyer Guide with Product Ratings)</option>
                <option value="FAQ">FAQ (Technical Q&A Format)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Canonical URL
              </label>
              <input
                type="url"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder="https://arthoverse.vercel.app/blog/..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
              />
            </div>

            {/* Google SERP Preview Card */}
            <div className="pt-4 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Google Search Snippet Preview
              </span>
              <div className="p-4 rounded-xl bg-white text-slate-900 shadow-md">
                <div className="text-xs text-slate-600 truncate">
                  https://arthoverse.vercel.app › blog › {slug || 'post-url'}
                </div>
                <div className="text-base text-blue-800 hover:underline font-semibold leading-tight mt-0.5">
                  {seoTitle || title || 'Untitled Article'}
                </div>
                <div className="text-xs text-slate-600 line-clamp-2 mt-1">
                  {metaDescription || excerpt || 'Article excerpt snippet will be indexed by search crawlers.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: MONETIZATION */}
      {activeSection === 'monetization' && (
        <div className="max-w-4xl space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div>
              <h3 className="font-bold text-white text-base">Affiliate Products & Monetization</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Embed high-converting product comparison tables, ratings, and FTC-compliant disclosure notices.
              </p>
            </div>

            {/* Disclosure Toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <span className="font-bold text-xs text-white block">
                  FTC Affiliate Disclosure Notice
                </span>
                <span className="text-[11px] text-slate-400">
                  Renders mandatory compliance warning banner at top of article
                </span>
              </div>
              <input
                type="checkbox"
                checked={affiliateDisclosure}
                onChange={(e) => setAffiliateDisclosure(e.target.checked)}
                className="w-5 h-5 rounded bg-slate-900 text-blue-600 focus:ring-0"
              />
            </div>

            {/* Product List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Featured Affiliate Products ({affiliateLinks.length})
                </h4>
                <button
                  type="button"
                  onClick={addAffiliateItem}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product Card</span>
                </button>
              </div>

              {affiliateLinks.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeAffiliateItem(idx)}
                    className="absolute top-3 right-3 text-rose-400 hover:text-rose-300 p-1"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Product Name</label>
                      <input
                        type="text"
                        value={item.product_name}
                        onChange={(e) => updateAffiliateItem(idx, 'product_name', e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Affiliate Destination Link</label>
                      <input
                        type="url"
                        value={item.affiliate_url}
                        onChange={(e) => updateAffiliateItem(idx, 'affiliate_url', e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Price (e.g. $1,999 or $20/mo)</label>
                      <input
                        type="text"
                        value={item.price}
                        onChange={(e) => updateAffiliateItem(idx, 'price', e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Rating & Badge</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="0.1"
                          max="5"
                          min="1"
                          value={item.rating ?? ''}
                          onChange={(e) => updateAffiliateItem(idx, 'rating', e.target.value === '' ? undefined : parseFloat(e.target.value))}
                          className="w-20 px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                        />
                        <input
                          type="text"
                          value={item.badge || ''}
                          placeholder="e.g. Best Value, Top Pick"
                          onChange={(e) => updateAffiliateItem(idx, 'badge', e.target.value)}
                          className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
