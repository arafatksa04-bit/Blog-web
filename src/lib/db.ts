import fs from 'fs';
import path from 'path';
import { Post, Category, Comment, Subscriber, SiteSettings, AffiliateProduct } from '@/types';
import { initialPosts, initialCategories, initialSettings } from '@/data/seedData';
import { isSupabaseConfigured, supabaseAdmin } from './supabase';
import { generateSlug, calculateReadingTime, extractMetaDescription } from './utils';

export { generateSlug, calculateReadingTime, extractMetaDescription };
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

interface DatabaseSchema {
  posts: Post[];
  categories: Category[];
  comments: Comment[];
  subscribers: Subscriber[];
  settings: SiteSettings;
  media: Array<{
    id: string;
    file_name: string;
    file_url: string;
    file_size?: number;
    mime_type?: string;
    alt_text?: string;
    created_at: string;
  }>;
}

// ----------------------------------------------------
// Local Fallback JSON Database Helpers
// ----------------------------------------------------
function ensureDbFile(): DatabaseSchema {
  // Vercel's serverless filesystem is READ-ONLY: mkdir/write throw there.
  // The local JSON DB is only a dev fallback; on a read-only filesystem we
  // must return an empty in-memory DB instead of crashing the request
  // (a throw here 500s every page that touches db.ts, including a
  // not-found slug that should simply 404). (Fix 1 Dec 2026: /blog 500.)
  const emptyDb = (): DatabaseSchema => ({
    posts: [],
    categories: [],
    comments: [],
    subscribers: [],
    settings: initialSettings,
    media: []
  });
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initialData: DatabaseSchema = {
        posts: initialPosts,
        categories: initialCategories,
        comments: [
          {
            id: 'comm-1',
            post_id: 'post-ai-laptops-2026',
            author_name: 'David Miller',
            author_email: 'david@example.com',
            content: 'The M4 Max benchmarks with local Llama 3 70B quantization are truly revolutionary. Saved me thousands on cloud GPU costs!',
            status: 'approved',
            created_at: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString()
          },
          {
            id: 'comm-2',
            post_id: 'post-adsense-bengali-guide',
            author_name: 'রাশেদ করিম',
            author_email: 'rashed@example.com',
            content: 'অসাধারণ বিস্তারিত গাইডলাইন! বিশেষ করে হাই সিপিসি নিশের তালিকাটি নতুন ব্লগারদের জন্য অনেক উপকারে আসবে।',
            status: 'approved',
            created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
          }
        ],
        subscribers: [
          {
            id: 'sub-1',
            email: 'sample.reader@gmail.com',
            status: 'active',
            source: 'homepage_hero',
            created_at: new Date().toISOString()
          }
        ],
        settings: initialSettings,
        media: []
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }

    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('Error reading JSON DB, reinitializing:', err);
      const initialData: DatabaseSchema = {
        posts: initialPosts,
        categories: initialCategories,
        comments: [],
        subscribers: [],
        settings: initialSettings,
        media: []
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
  } catch (e) {
    console.warn('Local JSON DB unavailable (read-only filesystem?), using empty in-memory fallback:', e);
    return emptyDb();
  }
}

function writeDbFile(data: DatabaseSchema) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to DB file:', err);
  }
}

// ----------------------------------------------------
// POSTS CRUD API
// ----------------------------------------------------
export async function getPosts(options: {
  status?: string;
  categorySlug?: string;
  tag?: string;
  search?: string;
  language?: string;
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
  trendingOnly?: boolean;
  orderBy?: 'published_at' | 'view_count';
} = {}): Promise<{ posts: Post[]; total: number }> {
  const {
    status = 'published',
    categorySlug,
    tag,
    search,
    language,
    limit = 50,
    offset = 0,
    featuredOnly,
    trendingOnly,
    orderBy = 'published_at'
  } = options;

  // 1. If Supabase is configured, fetch from Supabase
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      let query = supabaseAdmin
        .from('posts')
        .select('*, category:categories(*)', { count: 'exact' });

      if (status !== 'all') {
        query = query.eq('status', status);
      }
      if (language && language !== 'all') {
        query = query.or(`language.eq.${language},language.eq.both`);
      }
      if (featuredOnly) {
        query = query.eq('is_featured', true);
      }
      if (trendingOnly) {
        query = query.eq('is_trending', true);
      }
      if (search) {
        query = query.or(`title.ilike.%${search}%,title_bn.ilike.%${search}%,excerpt.ilike.%${search}%`);
      }
      if (tag) {
        query = query.contains('tags', [tag]);
      }

      // Category filter MUST be applied in the database query, before .range().
      // Filtering in memory after .range() returned the first N posts overall
      // and then discarded the ones outside the category, so category pages
      // showed the wrong posts and most posts were hidden from their own
      // category (verified 30 Nov 2026: 56/106 posts hidden).
      if (categorySlug) {
        const categoryId = categoryIdForSlug(categorySlug);
        if (!categoryId) {
          return { posts: [], total: 0 };
        }
        query = query.eq('category_id', categoryId);
      }

      if (orderBy === 'view_count') {
        query = query.order('view_count', { ascending: false })
                     .order('published_at', { ascending: false });
      } else {
        query = query.order('published_at', { ascending: false });
      }
      query = query.range(offset, offset + limit - 1);

      const { data, count, error } = await query;
      if (!error && data) {
        const posts = data as Post[];
        return { posts, total: count ?? posts.length };
      }
    } catch (e) {
      console.warn('Supabase fetch failed, falling back to local DB:', e);
    }
  }

  // 2. Local JSON DB Fallback
  const db = ensureDbFile();
  let list = [...db.posts];

  // Populate categories
  list = list.map(p => {
    const cat = db.categories.find(c => c.id === p.category_id);
    return { ...p, category: cat };
  });

  if (status !== 'all') {
    list = list.filter(p => p.status === status);
  }

  if (language && language !== 'all') {
    list = list.filter(p => p.language === language || p.language === 'both');
  }

  if (categorySlug) {
    list = list.filter(p => p.category?.slug === categorySlug);
  }

  if (tag) {
    list = list.filter(p => Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase() === tag.toLowerCase()));
  }

  if (featuredOnly) {
    list = list.filter(p => p.is_featured);
  }

  if (trendingOnly) {
    list = list.filter(p => p.is_trending);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(p => 
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.title_bn && p.title_bn.toLowerCase().includes(q)) ||
      (p.excerpt && p.excerpt.toLowerCase().includes(q)) ||
      (p.excerpt_bn && p.excerpt_bn.toLowerCase().includes(q)) ||
      (p.focus_keyword && p.focus_keyword.toLowerCase().includes(q))
    );
  }

  // Sort: by views (then recency) when requested, else by published_at DESC.
  if (orderBy === 'view_count') {
    list.sort((a, b) =>
      (b.view_count || 0) - (a.view_count || 0) ||
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  } else {
    list.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  }

  const total = list.length;
  const paginated = list.slice(offset, offset + limit);

  return { posts: paginated, total };
}

/** Most-read published posts, ordered by real stored view_count. Returns [] until posts have views. */
export async function getTopPosts(limit = 5): Promise<Post[]> {
  const { posts } = await getPosts({ limit, status: 'published', orderBy: 'view_count' });
  // Only posts with at least one real view qualify as "most read".
  return posts.filter((p) => (p.view_count || 0) > 0);
}

/** Exact all-time total of stored post views (all posts, not a page slice). */
export async function getTotalViews(): Promise<number> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin.rpc('total_post_views');
      if (!error && data != null) return Number(data);
    } catch { /* fall through to the sum below */ }
    // Fallback: sum in code over published posts (paginated read, 1000/page).
    let total = 0; let offset = 0;
    for (;;) {
      const { data } = await supabaseAdmin.from('posts')
        .select('view_count').eq('status', 'published').range(offset, offset + 999);
      if (!data || data.length === 0) break;
      total += data.reduce((s, r: any) => s + (r.view_count || 0), 0);
      if (data.length < 1000) break;
      offset += 1000;
    }
    return total;
  }
  const db = ensureDbFile();
  return db.posts.reduce((s, p) => s + (p.view_count || 0), 0);
}

// ----------------------------------------------------
// Category Mapping & UUID Helpers
// ----------------------------------------------------
export const CATEGORY_MAP: Record<string, string> = {
  // UUID Direct Matches
  '11111111-1111-1111-1111-111111111111': '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222': '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333': '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444': '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555': '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666': '66666666-6666-6666-6666-666666666666',
  '77777777-7777-7777-7777-777777777777': '77777777-7777-7777-7777-777777777777',
  '88888888-8888-8888-8888-888888888888': '88888888-8888-8888-8888-888888888888',

  // 1. AI & Tech
  'cat-tech-ai': '11111111-1111-1111-1111-111111111111',
  'technology-ai': '11111111-1111-1111-1111-111111111111',
  'ai-tech': '11111111-1111-1111-1111-111111111111',
  'technology & ai': '11111111-1111-1111-1111-111111111111',
  'technology': '11111111-1111-1111-1111-111111111111',
  'tech': '11111111-1111-1111-1111-111111111111',
  'ai': '11111111-1111-1111-1111-111111111111',

  // 2. Gadgets & Reviews
  'cat-gadget-reviews': '22222222-2222-2222-2222-222222222222',
  'gadgets-hardware': '22222222-2222-2222-2222-222222222222',
  'gadgets-reviews': '22222222-2222-2222-2222-222222222222',
  'gadgets & reviews': '22222222-2222-2222-2222-222222222222',
  'gadgets & hardware': '22222222-2222-2222-2222-222222222222',
  'gadgets': '22222222-2222-2222-2222-222222222222',
  'reviews': '22222222-2222-2222-2222-222222222222',

  // 3. Make Money Online
  'make-money-online': '33333333-3333-3333-3333-333333333333',
  'make money online': '33333333-3333-3333-3333-333333333333',
  'cat-online-income': '33333333-3333-3333-3333-333333333333',
  'online-income': '33333333-3333-3333-3333-333333333333',
  'cat-adsense-blueprint': '33333333-3333-3333-3333-333333333333',
  'adsense-blueprint': '33333333-3333-3333-3333-333333333333',
  'adsense': '33333333-3333-3333-3333-333333333333',
  'money': '33333333-3333-3333-3333-333333333333',

  // 4. Business & Side Hustles
  'business-side-hustles': '44444444-4444-4444-4444-444444444444',
  'business & side hustles': '44444444-4444-4444-4444-444444444444',
  'side-hustles': '44444444-4444-4444-4444-444444444444',
  'cat-affiliate-marketing': '44444444-4444-4444-4444-444444444444',
  'affiliate-marketing': '44444444-4444-4444-4444-444444444444',
  'affiliate': '44444444-4444-4444-4444-444444444444',
  'business': '44444444-4444-4444-4444-444444444444',

  // 5. Personal Finance & Investing
  'personal-finance': '55555555-5555-5555-5555-555555555555',
  'personal finance & investing': '55555555-5555-5555-5555-555555555555',
  'personal-finance-investing': '55555555-5555-5555-5555-555555555555',
  'finance': '55555555-5555-5555-5555-555555555555',
  'investing': '55555555-5555-5555-5555-555555555555',
  'cat-software-tools': '55555555-5555-5555-5555-555555555555',
  'cat-hosting-tools': '55555555-5555-5555-5555-555555555555',
  'software-tools': '55555555-5555-5555-5555-555555555555',

  // 6. Jobs Abroad & Visa Guides
  'jobs-abroad-visa': '66666666-6666-6666-6666-666666666666',
  'jobs abroad & visa guides': '66666666-6666-6666-6666-666666666666',
  'jobs-abroad': '66666666-6666-6666-6666-666666666666',
  'visa-guides': '66666666-6666-6666-6666-666666666666',
  'jobs': '66666666-6666-6666-6666-666666666666',
  'visa': '66666666-6666-6666-6666-666666666666',

  // 7. Education & Skills
  'education-skills': '77777777-7777-7777-7777-777777777777',
  'education & skills': '77777777-7777-7777-7777-777777777777',
  'education': '77777777-7777-7777-7777-777777777777',
  'skills': '77777777-7777-7777-7777-777777777777',

  // 8. Health & Lifestyle
  'health-lifestyle': '88888888-8888-8888-8888-888888888888',
  'health & lifestyle': '88888888-8888-8888-8888-888888888888',
  'health': '88888888-8888-8888-8888-888888888888',
  'lifestyle': '88888888-8888-8888-8888-888888888888',

  // 9-16. News categories (created 1 Dec 2026 for the news section).
  // Slugs carry the news- prefix on purpose: the bare words 'business',
  // 'technology' and 'health' are already aliases of blog categories
  // 4, 1 and 8 above, so reusing them here would silently re-file
  // blog posts. Deterministic UUIDs match the rows created via the
  // categories API with the same ids.
  'news-bangladesh': '10101010-1010-1010-1010-101010101010',
  'news-world': '20202020-2020-2020-2020-202020202020',
  'news-sports': '30303030-3030-3030-3030-303030303030',
  'news-business': '40404040-4040-4040-4040-404040404040',
  'news-technology': '50505050-5050-5050-5050-505050505050',
  'news-entertainment': '60606060-6060-6060-6060-606060606060',
  'news-health': '70707070-7070-7070-7070-707070707070',
  'news-politics': '80808080-8080-8080-8080-808080808080',
  '10101010-1010-1010-1010-101010101010': '10101010-1010-1010-1010-101010101010',
  '20202020-2020-2020-2020-202020202020': '20202020-2020-2020-2020-202020202020',
  '30303030-3030-3030-3030-303030303030': '30303030-3030-3030-3030-303030303030',
  '40404040-4040-4040-4040-404040404040': '40404040-4040-4040-4040-404040404040',
  '50505050-5050-5050-5050-505050505050': '50505050-5050-5050-5050-505050505050',
  '60606060-6060-6060-6060-606060606060': '60606060-6060-6060-6060-606060606060',
  '70707070-7070-7070-7070-707070707070': '70707070-7070-7070-7070-707070707070',
  '80808080-8080-8080-8080-808080808080': '80808080-8080-8080-8080-808080808080'
};

export function resolveCategoryId(raw?: string | null): string {
  if (!raw) return '11111111-1111-1111-1111-111111111111';
  const trimmed = raw.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (CATEGORY_MAP[lower]) {
    return CATEGORY_MAP[lower];
  }
  return '11111111-1111-1111-1111-111111111111';
}

/**
 * Map a category slug to its UUID, or null when the slug is unknown.
 * Unlike resolveCategoryId (which defaults to Technology & AI for admin
 * writes), a read must return NO posts for an unknown slug — never another
 * category's posts.
 */
export function categoryIdForSlug(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed;
  }
  return CATEGORY_MAP[trimmed.toLowerCase()] ?? null;
}

export async function getPostBySlug(slug: string, _incrementView: boolean = false): Promise<Post | null> {
  // NOTE: view counting moved to POST /api/posts/[id]/view (deduped,
  // client-triggered). This function never increments — crawlers and ISR
  // revalidations must not inflate counts. The parameter is kept for
  // call-site compatibility but is ignored.
  const decodedSlug = decodeURIComponent(slug);

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      let { data, error } = await supabaseAdmin
        .from('posts')
        .select('*, category:categories(*)')
        .eq('slug', decodedSlug)
        .maybeSingle();

      if (!data) {
        const byId = await supabaseAdmin
          .from('posts')
          .select('*, category:categories(*)')
          .eq('id', decodedSlug)
          .maybeSingle();
        data = byId.data;
        error = byId.error;
      }

      if (!error && data) {
        return data as Post;
      }
      // Supabase answered cleanly but found no such post: it does not
      // exist. Return null (404) instead of falling through to the local
      // JSON DB, whose file access throws on Vercel's read-only
      // filesystem and 500s the page. (Fix 1 Dec 2026: /blog 500.)
      if (!error) return null;
    } catch (e) {
      console.warn('Supabase getPostBySlug failed, using local DB:', e);
    }
  }

  const db = ensureDbFile();
  const index = db.posts.findIndex(p => p.slug === decodedSlug || p.id === decodedSlug);
  if (index === -1) return null;

  const post = db.posts[index];
  const cat = db.categories.find(c => c.id === post.category_id);
  return { ...post, category: cat };
}

export async function getPostById(id: string): Promise<Post | null> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      let { data, error } = await supabaseAdmin
        .from('posts')
        .select('*, category:categories(*)')
        .eq('id', id)
        .maybeSingle();

      if (!data) {
        const bySlug = await supabaseAdmin
          .from('posts')
          .select('*, category:categories(*)')
          .eq('slug', id)
          .maybeSingle();
        data = bySlug.data;
        error = bySlug.error;
      }

      if (data) return data as Post;
      // Supabase answered cleanly but found nothing: return null (404)
      // instead of falling through to the local JSON DB (throws on
      // Vercel's read-only filesystem). (Fix 1 Dec 2026: /blog 500.)
      if (!error) return null;
    } catch (e) {
      // fallback
    }
  }

  const db = ensureDbFile();
  const post = db.posts.find(p => p.id === id || p.slug === id);
  if (!post) return null;
  const cat = db.categories.find(c => c.id === post.category_id);
  return { ...post, category: cat };
}

export async function createPost(input: Partial<Post> & { category_slug?: string }): Promise<Post> {
  const db = ensureDbFile();

  const id = input.id || `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const title = input.title?.trim() || 'Untitled Post';
  const slug = input.slug ? generateSlug(input.slug) : generateSlug(title);
  
  // Resolve category ID to valid Supabase UUID
  const rawCat = input.category_id || input.category_slug || (input as any).category;
  const category_id = resolveCategoryId(
    typeof rawCat === 'string' ? rawCat : (rawCat?.id || rawCat?.slug)
  );

  // Ensure unique slug
  let uniqueSlug = slug;
  let counter = 1;
  if (isSupabaseConfigured && supabaseAdmin) {
    while (true) {
      const { data } = await supabaseAdmin
        .from('posts')
        .select('id')
        .eq('slug', uniqueSlug)
        .maybeSingle();
      if (!data || data.id === id) break;
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
  } else {
    while (db.posts.some(p => p.slug === uniqueSlug && p.id !== id)) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
  }

  const content = input.content || '';
  const excerpt = input.excerpt?.trim() || extractMetaDescription(content, 160);
  const reading_time = input.reading_time || calculateReadingTime(content);

  const newPost: Post = {
    id,
    title,
    title_bn: input.title_bn?.trim() || '',
    slug: uniqueSlug,
    content,
    content_bn: input.content_bn || '',
    excerpt,
    excerpt_bn: input.excerpt_bn || '',
    featured_image: input.featured_image || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    alt_text: input.alt_text || title,
    category_id,
    tags: Array.isArray(input.tags) ? input.tags : [],
    status: input.status || 'published',
    language: input.language || 'en',
    published_at: input.published_at || new Date().toISOString(),
    scheduled_for: input.scheduled_for || undefined,
    author_name: input.author_name || 'Editorial Team',
    author_avatar: input.author_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    author_bio: input.author_bio || 'Technology & Digital Marketing Specialist',
    reading_time,
    view_count: input.view_count || 0,
    is_featured: Boolean(input.is_featured),
    is_trending: Boolean(input.is_trending),
    seo_title: input.seo_title?.trim() || title,
    meta_description: input.meta_description?.trim() || excerpt,
    focus_keyword: input.focus_keyword?.trim() || '',
    canonical_url: input.canonical_url || `${db.settings.site_url}/blog/${uniqueSlug}`,
    og_image: input.og_image || input.featured_image || '',
    schema_type: input.schema_type || 'Article',
    affiliate_disclosure: input.affiliate_disclosure !== false,
    affiliate_links: Array.isArray(input.affiliate_links) ? input.affiliate_links : [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  // Strip non-table properties
  delete (newPost as any).category_slug;
  delete (newPost as any).category;

  if (isSupabaseConfigured && supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('posts')
      .insert([newPost])
      .select('*, category:categories(*)')
      .single();

    if (error) {
      console.error('Supabase createPost insert failed:', error);
      throw new Error(`Failed to insert post into Supabase: ${error.message} (${error.code})`);
    }

    if (data) {
      try {
        db.posts.unshift(data as Post);
        writeDbFile(db);
      } catch (_) {}
      return data as Post;
    }
  }

  db.posts.unshift(newPost);
  writeDbFile(db);
  const cat = db.categories.find(c => c.id === newPost.category_id);
  return { ...newPost, category: cat };
}

export async function updatePost(id: string, updates: Partial<Post> & { category_slug?: string }): Promise<Post | null> {
  const existing = (await getPostById(id)) || (await getPostBySlug(id, false));
  if (!existing) return null;

  let slug = existing.slug;
  if (updates.slug && updates.slug !== existing.slug) {
    slug = generateSlug(updates.slug);
  }

  const content = updates.content !== undefined ? updates.content : existing.content;
  const reading_time = updates.reading_time || calculateReadingTime(content);

  const cleanUpdates = { ...updates };
  delete (cleanUpdates as any).category;

  if (cleanUpdates.category_id || cleanUpdates.category_slug) {
    cleanUpdates.category_id = resolveCategoryId(cleanUpdates.category_id || cleanUpdates.category_slug);
  }
  delete cleanUpdates.category_slug;

  const updated: Post = {
    ...existing,
    ...cleanUpdates,
    id: existing.id,
    slug,
    reading_time,
    updated_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabaseAdmin) {
    const { category, ...dbPayload } = updated as any;
    const { data, error } = await supabaseAdmin
      .from('posts')
      .update(dbPayload)
      .eq('id', id)
      .select('*, category:categories(*)')
      .single();

    if (error) {
      console.error('Supabase updatePost failed:', error);
      throw new Error(`Failed to update post in Supabase: ${error.message}`);
    }

    if (data) {
      return data as Post;
    }
  }

  const db = ensureDbFile();
  const index = db.posts.findIndex(p => p.id === id);
  if (index !== -1) {
    db.posts[index] = updated;
    writeDbFile(db);
  }
  return updated;
}

export async function deletePost(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from('posts').delete().eq('id', id);
    if (error) {
      console.error('Supabase delete failed:', error);
      return false;
    }
    const db = ensureDbFile();
    db.posts = db.posts.filter(p => p.id !== id);
    writeDbFile(db);
    return true;
  }

  const db = ensureDbFile();
  const initialLen = db.posts.length;
  db.posts = db.posts.filter(p => p.id !== id);
  if (db.posts.length !== initialLen) {
    writeDbFile(db);
    return true;
  }
  return false;
}

// ----------------------------------------------------
// CATEGORIES API
// ----------------------------------------------------
export async function getCategories(): Promise<Category[]> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('categories')
        .select('*')
        .order('order_index', { ascending: true });
      if (!error && data) return data as Category[];
    } catch (e) {}
  }

  const db = ensureDbFile();
  // Count posts per category
  return db.categories.map(c => ({
    ...c,
    post_count: db.posts.filter(p => p.category_id === c.id && p.status === 'published').length
  }));
}

export const SLUG_ALIASES: Record<string, string> = {
  'adsense-blueprint': 'make-money-online',
  'online-income': 'make-money-online',
  'affiliate-marketing': 'business-side-hustles',
  'software-tools': 'technology-ai',
  'hosting-tools': 'business-side-hustles',
  'gadget-reviews': 'gadgets-hardware',
  'ai-tech': 'technology-ai',
  'jobs-abroad': 'jobs-abroad-visa'
};

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const targetSlug = SLUG_ALIASES[slug] || slug;

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      let { data, error } = await supabaseAdmin
        .from('categories')
        .select('*')
        .eq('slug', targetSlug)
        .maybeSingle();

      if (!data && targetSlug !== slug) {
        const fallback = await supabaseAdmin
          .from('categories')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();
        data = fallback.data;
      }

      if (data) return data as Category;
    } catch (e) {}
  }

  const db = ensureDbFile();
  const cat = db.categories.find(c => c.slug === targetSlug || c.slug === slug);
  if (!cat) return null;
  return {
    ...cat,
    post_count: db.posts.filter(p => p.category_id === cat.id && p.status === 'published').length
  };
}

export async function createCategory(input: Partial<Category>): Promise<Category> {
  const db = ensureDbFile();
  const id = input.id || `cat-${Date.now()}`;
  const name = input.name || 'New Category';
  const slug = input.slug ? generateSlug(input.slug) : generateSlug(name);

  const newCat: Category = {
    id,
    name,
    name_bn: input.name_bn || name,
    slug,
    description: input.description || '',
    description_bn: input.description_bn || '',
    image_url: input.image_url || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    color: input.color || '#3b82f6',
    order_index: db.categories.length + 1
  };

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('categories')
        .insert([newCat])
        .select()
        .single();
      if (!error && data) return data as Category;
    } catch (e) {}
  }

  db.categories.push(newCat);
  writeDbFile(db);
  return newCat;
}

// ----------------------------------------------------
// COMMENTS API
// ----------------------------------------------------
export async function getComments(postId: string): Promise<Comment[]> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('comments')
        .select('*')
        .eq('post_id', postId)
        .eq('status', 'approved')
        .order('created_at', { ascending: false });
      if (!error && data) return data as Comment[];
    } catch (e) {}
  }

  const db = ensureDbFile();
  return db.comments.filter(c => c.post_id === postId && c.status === 'approved');
}

export async function addComment(comment: Omit<Comment, 'id' | 'created_at'>): Promise<Comment> {
  const newComment: Comment = {
    ...comment,
    id: `comm-${Date.now()}`,
    status: 'approved',
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('comments')
        .insert([newComment])
        .select()
        .single();
      if (!error && data) return data as Comment;
    } catch (e) {}
  }

  const db = ensureDbFile();
  db.comments.unshift(newComment);
  writeDbFile(db);
  return newComment;
}

// ----------------------------------------------------
// NEWSLETTER SUBSCRIBERS API
// ----------------------------------------------------
export async function addSubscriber(email: string, source: string = 'newsletter'): Promise<{ success: boolean; message: string }> {
  if (!email || !email.includes('@')) {
    return { success: false, message: 'Invalid email address' };
  }

  const normalized = email.toLowerCase().trim();

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin
        .from('subscribers')
        .insert([{ email: normalized, source, status: 'active' }]);
      if (!error) return { success: true, message: 'Subscribed successfully!' };
    } catch (e) {}
  }

  const db = ensureDbFile();
  const exists = db.subscribers.some(s => s.email === normalized);
  if (!exists) {
    db.subscribers.push({
      id: `sub-${Date.now()}`,
      email: normalized,
      status: 'active',
      source,
      created_at: new Date().toISOString()
    });
    writeDbFile(db);
  }

  return { success: true, message: 'Thank you for subscribing to ArthoVerse!' };
}

// ----------------------------------------------------
// SETTINGS API
// ----------------------------------------------------
export async function getSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('settings')
        .select('*')
        .eq('key', 'site_config')
        .single();
      if (!error && data?.value) return data.value as SiteSettings;
    } catch (e) {}
  }

  const db = ensureDbFile();
  return db.settings || initialSettings;
}

export async function updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
  const db = ensureDbFile();
  const updated = { ...db.settings, ...updates };

  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      await supabaseAdmin
        .from('settings')
        .upsert([{ key: 'site_config', value: updated, updated_at: new Date().toISOString() }]);
    } catch (e) {}
  }

  db.settings = updated;
  writeDbFile(db);
  return updated;
}
