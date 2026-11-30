export interface Post {
  id: string;
  title: string;
  title_bn?: string;
  slug: string;
  content: string; // HTML or Markdown
  content_bn?: string;
  excerpt: string;
  excerpt_bn?: string;
  featured_image: string;
  alt_text: string;
  category_id: string;
  category?: Category;
  tags: string[];
  status: 'published' | 'draft' | 'scheduled';
  language: 'en' | 'bn' | 'both';
  published_at: string;
  scheduled_for?: string;
  author_name: string;
  author_avatar: string;
  author_bio?: string;
  reading_time: string;
  view_count: number;
  is_featured: boolean;
  is_trending: boolean;
  
  // SEO Parameters
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  canonical_url?: string;
  og_image?: string;
  schema_type?: 'Article' | 'NewsArticle' | 'BlogPosting' | 'Review';
  
  // Monetization & Affiliate
  affiliate_disclosure?: boolean;
  affiliate_links?: AffiliateProduct[];
  
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  name_bn: string;
  slug: string;
  description?: string;
  description_bn?: string;
  image_url?: string;
  color?: string;
  order_index?: number;
  post_count?: number;
}

export interface AffiliateProduct {
  id?: string;
  title?: string;
  product_name?: string;
  title_bn?: string;
  price?: string;
  badge?: string; // e.g. "Editor's Choice", "Best Budget", "সেরা নির্বাচন"
  rating?: number; // 4.8
  pros?: string[];
  cons?: string[];
  affiliate_url: string;
  cta_text?: string; // "Check Price on Amazon", "সেরা ডিসকাউন্টে কিনুন"
  image_url?: string;
  description?: string;
  network?: string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  author_email?: string;
  content: string;
  status: 'approved' | 'pending' | 'spam';
  created_at: string;
}

export interface Subscriber {
  id: string;
  email: string;
  status: 'active' | 'unsubscribed';
  source?: string;
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  site_name_bn: string;
  site_tagline: string;
  site_tagline_bn: string;
  site_description: string;
  site_description_bn: string;
  site_url: string;
  adsense_client_id: string;
  adsense_enabled: boolean;
  demo_ads_enabled: boolean;
  adsense_demo_mode?: boolean;
  adsense_slot_leaderboard?: string;
  adsense_slot_in_article?: string;
  adsense_slot_sidebar?: string;
  adsense_slot_footer?: string;
  ga_measurement_id: string;
  google_search_console_code: string;
  muse_api_key: string;
  default_language: 'en' | 'bn';
  affiliate_disclaimer: string;
  affiliate_disclaimer_bn: string;
  contact_email: string;
  social_links: {
    facebook?: string;
    twitter?: string;
    youtube?: string;
    linkedin?: string;
    telegram?: string;
  };
}
