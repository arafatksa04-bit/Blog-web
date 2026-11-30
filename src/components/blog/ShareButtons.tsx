'use client';

import React, { useState } from 'react';
import { Link2, Check, Share2 } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { Button } from '@/components/ui/button';

interface ShareButtonsProps {
  title: string;
  url: string;
}

export default function ShareButtons({ title, url }: ShareButtonsProps) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const fullUrl = typeof window !== 'undefined' ? window.location.href : url;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(fullUrl)}`,
      '_blank'
    );
  };

  const shareFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
      '_blank'
    );
  };

  const shareLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(fullUrl)}`,
      '_blank'
    );
  };

  const shareWhatsApp = () => {
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(title + ' ' + fullUrl)}`,
      '_blank'
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2 py-4 border-y border-slate-200 dark:border-slate-800 my-6">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-2">
        <Share2 className="w-3.5 h-3.5" />
        <span>{t('share_post')}:</span>
      </span>

      {/* X / Twitter */}
      <Button
        variant="secondary"
        size="icon"
        onClick={shareTwitter}
        className="h-8 w-8 rounded-lg"
        title="Share on X (Twitter)"
        aria-label="Share on X (Twitter)"
      >
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </Button>

      {/* Facebook */}
      <Button
        variant="secondary"
        size="icon"
        onClick={shareFacebook}
        className="h-8 w-8 rounded-lg hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white"
        title="Share on Facebook"
        aria-label="Share on Facebook"
      >
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.704 0-1.25.107-1.558.307-.37.234-.572.639-.572 1.252v2.423h4.353l-.582 3.667H13.6v7.98H9.101z" />
        </svg>
      </Button>

      {/* LinkedIn */}
      <Button
        variant="secondary"
        size="icon"
        onClick={shareLinkedIn}
        className="h-8 w-8 rounded-lg hover:bg-blue-700 hover:text-white dark:hover:bg-blue-700 dark:hover:text-white"
        title="Share on LinkedIn"
        aria-label="Share on LinkedIn"
      >
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      </Button>

      {/* WhatsApp */}
      <Button
        variant="ghost"
        onClick={shareWhatsApp}
        className="h-8 px-2.5 py-1.5 text-xs bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
        title="Share on WhatsApp"
        aria-label="Share on WhatsApp"
      >
        WhatsApp
      </Button>

      {/* Copy Link */}
      <Button
        variant="secondary"
        size="sm"
        onClick={copyToClipboard}
        className="h-8 px-3 py-1.5 font-medium"
        title="Copy Link"
        aria-label="Copy Link"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-500 font-semibold">{t('copied')}</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" />
            <span>{t('copy_link')}</span>
          </>
        )}
      </Button>
    </div>
  );
}
