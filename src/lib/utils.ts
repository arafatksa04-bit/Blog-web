import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Browser-safe and server-safe slug generator supporting Bengali Unicode
export function generateSlug(text: string): string {
  if (!text) return `post-${Date.now()}`;
  
  // Clean standard punctuation but preserve Bengali & alphanumeric unicode characters
  let slug = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '') // Keep all letters and numbers in any language including Bengali!
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `post-${Date.now()}`;
}

export function calculateReadingTime(content: string = ''): string {
  // Strip HTML tags for word count
  const clean = content.replace(/<[^>]*>?/gm, ' ');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function extractMetaDescription(content: string = '', maxLength: number = 160): string {
  const clean = content
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/[\r\n]+/g, ' ')
    .trim();
  if (clean.length <= maxLength) return clean;
  return clean.substring(0, maxLength).trim() + '...';
}
