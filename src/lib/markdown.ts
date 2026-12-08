/**
 * Shared Markdown -> safe HTML conversion for ArthoVerse post bodies.
 *
 * Problem (audit F-13/F-14, 30 Nov 2026): all 182 live posts store their
 * body as Markdown (`## ...`, `**...**`, `- ...`) but the post page injected
 * `post.content` verbatim into `dangerouslySetInnerHTML`, so readers saw
 * literal `##` / `**` markers, no H2/H3 outline existed, the
 * `.article-prose` heading CSS never applied, and the FAQPage extractor
 * (which needs HTML headings) could never fire.
 *
 * This module is the single conversion used by both the render path
 * (`src/app/blog/[slug]/page.tsx`) and the FAQ extractor
 * (`src/components/seo/JsonLd.tsx`), so the rendered page and the
 * structured data always agree.
 *
 * Notes:
 * - `marked@18` is used (already a dependency; v18.3.0 installed).
 *   GFM mode autolinks bare URLs, but without rel/target, so a small
 *   post-processing step hardens external links and linkifies any bare
 *   URL marked missed.
 * - Legacy seed posts (the 6 in the local fallback DB) already store
 *   HTML. `marked` passes HTML blocks through unchanged, so one code
 *   path handles both formats; no per-post format flag is needed.
 * - Output is sanitised with `sanitize-html` (pure JS, no jsdom) before it
 *   ever reaches `dangerouslySetInnerHTML`. Previously the raw stored
 *   content was injected with no sanitiser at all, so this also closes
 *   that XSS vector.
 *   NOTE (1 Dec 2026): the sanitiser was `isomorphic-dompurify` (jsdom)
 *   until it broke every post page live with
 *   `ERR_REQUIRE_ESM: require() of ES Module @exodus/bytes/encoding-lite.js`
 *   — jsdom's `html-encoding-sniffer@7` depends on the ESM-only
 *   `@exodus/bytes`, which Vercel's Node runtime cannot `require()`.
 *   Local Node 24 supports require(esm), which is why it rendered fine
 *   locally and 500'd live. `sanitize-html` has no jsdom/native deps, so
 *   this cannot recur. Do NOT reintroduce a jsdom-based sanitiser.
 * - Content `# ` (H1) headings are downgraded to H2: the page H1 is the
 *   post title alone, and a second H1 inside the body would break the
 *   document outline.
 */

import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

// Tags whose text content must never be linkified (code stays literal,
// and links must never nest inside an existing <a>).
const SKIP_LINKIFY_TAGS = new Set(['a', 'code', 'pre', 'script', 'style']);

// Trailing characters that are sentence punctuation, not part of a URL.
const URL_TRAILING_PUNCT = /[.,;:!?)\]}'"]+$/;

/** Strip all HTML tags, leaving plain text (for FAQ answers in JSON-LD). */
export function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Turn bare http(s) URLs in text nodes into links, and harden existing
 * external <a> tags with target="_blank" rel="nofollow noopener".
 * Only operates on text outside <a>/<code>/<pre>/<script>/<style>.
 */
export function linkifyHtml(html: string): string {
  // Split into tags and text segments, keeping the tags.
  const parts = html.split(/(<[^>]*>)/g);
  const openTags: string[] = [];

  const urlPattern = /(https?:\/\/[^\s<>"')\]]+)/g;

  return parts
    .map((part) => {
      if (part.startsWith('<')) {
        const tagMatch = /^<\/?([a-zA-Z][a-zA-Z0-9]*)/.exec(part);
        if (tagMatch) {
          const tagName = tagMatch[1].toLowerCase();
          if (part.startsWith('</')) {
            const idx = openTags.lastIndexOf(tagName);
            if (idx !== -1) openTags.splice(idx, 1);
          } else if (!part.endsWith('/>')) {
            openTags.push(tagName);
          }
          // Harden existing external links.
          if (tagName === 'a' && !part.startsWith('</')) {
            const hrefMatch = /href="(https?:\/\/[^"]*)"/i.exec(part);
            if (hrefMatch) {
              let tag = part;
              if (!/target\s*=/.test(tag)) {
                tag = tag.replace(/>$/, ' target="_blank">');
              }
              if (!/rel\s*=/.test(tag)) {
                tag = tag.replace(/>$/, ' rel="nofollow noopener">');
              }
              return tag;
            }
          }
        }
        return part;
      }

      // Text segment: skip when inside a tag whose text must stay literal.
      if (openTags.some((t) => SKIP_LINKIFY_TAGS.has(t))) return part;

      return part.replace(urlPattern, (url) => {
        const punctMatch = URL_TRAILING_PUNCT.exec(url);
        const trailing = punctMatch ? punctMatch[0] : '';
        const cleanUrl = trailing ? url.slice(0, -trailing.length) : url;
        if (!cleanUrl) return url;
        return (
          `<a href="${cleanUrl}" target="_blank" rel="nofollow noopener">${cleanUrl}</a>` +
          trailing
        );
      });
    })
    .join('');
}

/** Downgrade any H1 inside the body to H2 (the page H1 is the title). */
export function downgradeH1(html: string): string {
  return html
    .replace(/<h1(\s[^>]*)?>/gi, '<h2>')
    .replace(/<\/h1>/gi, '</h2>');
}

/**
 * Tags/attributes kept by the sanitizer (matches what marked emits, plus
 * the target/rel the linkifier adds to external links). `javascript:` and
 * other dangerous schemes are rejected (allowedSchemes is http/https/mailto
 * only), and <script>/<style> content is dropped entirely.
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'a', 'strong', 'em', 'b', 'i', 's', 'del', 'u', 'small', 'abbr',
    'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'hr', 'br',
    'img', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
    'div', 'span', 'input', 'sup', 'sub', 'kbd', 'mark'
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    code: ['class'],
    pre: ['class'],
    span: ['class'],
    td: ['colspan', 'rowspan', 'align'],
    th: ['colspan', 'rowspan', 'align'],
    input: ['type', 'checked', 'disabled']
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false
};

/**
 * Convert stored post content (Markdown, or legacy HTML) to sanitised
 * HTML ready for dangerouslySetInnerHTML.
 */
export function markdownToHtml(content: string | null | undefined): string {
  if (!content || !content.trim()) return '';
  const parsed = marked.parse(content, { gfm: true, breaks: false });
  const rawHtml = typeof parsed === 'string' ? parsed : '';
  if (!rawHtml) return '';
  const withHeadings = downgradeH1(rawHtml);
  const linked = linkifyHtml(withHeadings);
  return sanitizeHtml(linked, SANITIZE_OPTIONS);
}

export interface FaqPair {
  question: string;
  answer: string;
}

/**
 * Extract FAQ Q&A pairs from RENDERED post HTML (not from raw Markdown).
 *
 * Handles the formats actually stored in the corpus:
 *  1. New posts (68/182): a `## Frequently Asked Questions` H2 followed
 *     by paragraphs of the form `**Question?** Answer...`, which render
 *     as `<p><strong>Question?</strong> Answer...</p>`.
 *  2. Flagship post: `## Frequently Asked Questions (FAQ)` H2 followed
 *     by `### Question?` H3 headings with a following `<p>Answer</p>`.
 *  3. Legacy news posts (9): a bare `<h2>FAQ</h2>` heading followed by
 *     `<p><strong>Question?</strong> Answer...</p>` paragraphs — same
 *     bold-question shape as (1), but the old heading regex only matched
 *     "Frequently Asked Questions", so all 9 served 0 FAQPage (verified
 *     live 8 Dec 2026 on the hartal post). The heading regex below accepts
 *     "Frequently Asked Questions" (any suffix) or a bare "FAQ"/"FAQs".
 *
 * Bold-question pairs are only taken from inside the FAQ section, so a
 * bold lead-in elsewhere in the article is never misread as a question.
 * H3-question + paragraph pairs are recognised anywhere, since that shape
 * is unambiguous. The "The Short Answer" block is deliberately NOT treated
 * as FAQ material: it is a direct-answer intro, not a question/answer pair,
 * and FAQPage requires Question entities.
 */
export function extractFaqs(html: string): FaqPair[] {
  if (!html) return [];
  const faqs: FaqPair[] = [];
  const seen = new Set<string>();

  const push = (question: string, answer: string) => {
    const q = stripTags(question).trim();
    const a = stripTags(answer).trim();
    if (q.length > 5 && q.includes('?') && a.length > 10 && !seen.has(q)) {
      seen.add(q);
      faqs.push({ question: q, answer: a });
    }
  };

  // 1. Locate the FAQ section: a heading reading "Frequently Asked
  // Questions" (any suffix, e.g. "(FAQ)") or a bare "FAQ"/"FAQs" heading.
  const faqHeading =
    /<h[23][^>]*>\s*(?:Frequently Asked Questions|FAQs?)\b[^<]*<\/h[23]>/i.exec(html);
  if (faqHeading && faqHeading.index !== undefined) {
    const sectionStart = faqHeading.index + faqHeading[0].length;
    // Section ends at the next H2 (an H3 inside the section is a question).
    const rest = html.slice(sectionStart);
    const nextH2 = /<h2[^>]*>/i.exec(rest);
    const section = nextH2 && nextH2.index !== undefined ? rest.slice(0, nextH2.index) : rest;

    // 1a. Bold-question paragraphs: <p><strong>Q?</strong> Answer...</p>
    const boldQ = /<p[^>]*>\s*<strong>([^<]+)<\/strong>([\s\S]*?)<\/p>/gi;
    let m: RegExpExecArray | null;
    while ((m = boldQ.exec(section)) !== null) {
      push(m[1], m[2]);
    }

    // 1b. H3-question + following paragraph inside the section.
    const h3Q = /<h3[^>]*>([^<]+)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
    while ((m = h3Q.exec(section)) !== null) {
      push(m[1], m[2]);
    }
  }

  // 2. Fallback: H3-question + paragraph anywhere (covers an FAQ section
  // whose heading is worded differently, e.g. "FAQ" alone).
  const h3Anywhere = /<h3[^>]*>([^<]+)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = h3Anywhere.exec(html)) !== null) {
    push(m[1], m[2]);
  }

  return faqs;
}

/** Convenience: extract FAQs straight from stored (Markdown) content. */
export function extractFaqsFromMarkdown(content: string | null | undefined): FaqPair[] {
  if (!content) return [];
  return extractFaqs(markdownToHtml(content));
}
