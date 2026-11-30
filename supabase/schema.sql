-- ============================================================================
-- Supabase Database Schema for SEO Blog with Google AdSense & Affiliate Engine
-- Deploy-ready for Vercel + Supabase
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  name_bn VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  description_bn TEXT,
  image_url TEXT,
  color VARCHAR(20) DEFAULT '#3b82f6',
  order_index INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Posts Table (High-performance SEO & Monetization Optimized)
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_bn TEXT,
  slug VARCHAR(255) NOT NULL UNIQUE,
  content TEXT NOT NULL,
  content_bn TEXT,
  excerpt TEXT,
  excerpt_bn TEXT,
  featured_image TEXT,
  alt_text VARCHAR(255),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  status VARCHAR(20) DEFAULT 'published' CHECK (status IN ('published', 'draft', 'scheduled')),
  language VARCHAR(10) DEFAULT 'en' CHECK (language IN ('en', 'bn', 'both')),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scheduled_for TIMESTAMP WITH TIME ZONE,
  author_name VARCHAR(100) DEFAULT 'Editorial Team',
  author_avatar TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  author_bio TEXT DEFAULT 'Digital Marketer & Technology Journalist sharing high-income skills and gear reviews.',
  reading_time VARCHAR(20) DEFAULT '5 min read',
  view_count INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  is_trending BOOLEAN DEFAULT FALSE,
  
  -- SEO Fields
  seo_title VARCHAR(150),
  meta_description VARCHAR(255),
  focus_keyword VARCHAR(100),
  canonical_url TEXT,
  og_image TEXT,
  schema_type VARCHAR(50) DEFAULT 'Article' CHECK (schema_type IN ('Article', 'NewsArticle', 'BlogPosting', 'Review')),
  
  -- Monetization & Affiliate Fields
  affiliate_disclosure BOOLEAN DEFAULT TRUE,
  affiliate_links JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  author_name VARCHAR(100) NOT NULL,
  author_email VARCHAR(150),
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'spam')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Newsletter Subscribers Table
CREATE TABLE IF NOT EXISTS subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(150) NOT NULL UNIQUE,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  source VARCHAR(50) DEFAULT 'homepage_footer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Media Library Table
CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_size INT,
  mime_type VARCHAR(100),
  alt_text VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Site Settings (AdSense, Analytics, Site Meta, API Keys)
CREATE TABLE IF NOT EXISTS settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for lightning-fast SEO queries
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_is_featured ON posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_posts_is_trending ON posts(is_trending);
CREATE INDEX IF NOT EXISTS idx_posts_language ON posts(language);

-- Row Level Security (RLS) Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- Public can view active categories
CREATE POLICY "Public categories are viewable by everyone" ON categories
  FOR SELECT USING (true);

-- Public can view published posts
CREATE POLICY "Public published posts are viewable by everyone" ON posts
  FOR SELECT USING (status = 'published');

-- Public can view approved comments
CREATE POLICY "Public approved comments are viewable by everyone" ON comments
  FOR SELECT USING (status = 'approved');

-- Public can insert comments and subscriptions
CREATE POLICY "Public can submit comments" ON comments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can subscribe to newsletter" ON subscribers
  FOR INSERT WITH CHECK (true);

-- Service Role / Admin has full access
CREATE POLICY "Admin full access on categories" ON categories USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access on posts" ON posts USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access on comments" ON comments USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access on subscribers" ON subscribers USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access on settings" ON settings USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access on media" ON media USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- Supabase Storage Bucket Setup (Run in Storage or SQL Editor)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('blog-images', 'blog-images', true) ON CONFLICT DO NOTHING;
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'blog-images');
-- CREATE POLICY "Auth Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'blog-images');
