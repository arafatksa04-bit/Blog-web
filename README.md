# ProTechPulse — SEO-Ready & Monetization-Optimized Blog Engine

A production-grade, deploy-ready Next.js 14 (App Router) + Tailwind CSS + Supabase blog platform engineered specifically for **Google AdSense display revenue**, **high-converting affiliate marketing**, **dual Bengali (বাংলা) & English localization**, and **autonomous AI content publishing via the Muse REST API**.

---

## 🚀 Live Features & Capabilities

### 1. Monetization-First Architecture
- **Google AdSense Ad Placements**:
  - Top Leaderboard (728×90 / responsive)
  - In-Article native display ads (paragraphs 3 & 7)
  - Sticky Sidebar Skyscraper (300×600)
  - Interactive **AdSense Demo Mode**: Toggle between high-fidelity preview placeholders (avoids policy strikes during development) and real `<ins class="adsbygoogle">` script tags.
- **Affiliate Marketing Engines**:
  - Sticky FTC-compliant **Affiliate Disclosures** on every article and dedicated `/affiliate-disclosure` legal page.
  - Interactive **Product Comparison Tables** ranking benchmark scores, pricing, and key pros/cons.
  - Conversion-optimized **Product Review Cards** with Star Ratings, Pros/Cons chips, and tracked `rel="nofollow sponsored"` CTA buttons.
  - High-paying SaaS & developer affiliate blueprints (earning recurring 30–50% payouts).

### 2. Dual Bengali (বাংলা) & English Language System
- One-click language switcher (`EN` ⇄ `বাংলা`) across all navigation bars, footers, and article views.
- Unicode-safe URL slugs (supports Bengali script: e.g. `/blog/সেরা-বাজেট-নয়েজ-ক্যান্সেলিং-হেডফোন`).
- Dual content schema: Every article stores separate `title`, `title_bn`, `content`, `content_bn`, `excerpt`, and `excerpt_bn`.

### 3. Dedicated External AI Agent REST API (Muse)
- Full programmatic publishing pipeline secured via `X-API-KEY`.
- Interactive Swagger-style documentation & live test console at `/api/docs`.
- Autonomous auto-generation:
  - Smart slug generation if omitted
  - SEO Title & Meta Description derived from body text
  - Reading time calculation
  - Instant dynamic `sitemap.xml` revalidation
- Endpoints:
  - `POST /api/posts`: Ingests articles with affiliate blocks & schema
  - `GET /api/posts`: Filters by status, category, tag, language, search
  - `PUT /api/posts/[id]`: Updates post fields
  - `DELETE /api/posts/[id]`: Removes posts
  - `POST /api/media/upload`: Uploads binary files or image URLs
  - `GET /api/categories`: Returns category metadata with post counts

### 4. Search Engine Optimization (SEO)
- Automated dynamic `sitemap.xml` with `<image:image>` extensions and freshness timestamps.
- Standard `robots.txt` disallowing `/admin` while directing spiders to `sitemap.xml`.
- Structured Schema.org JSON-LD on every single article:
  - `Article` schema for news & tutorials
  - `Review` schema with product pricing, ratings, and merchant availability
  - `BreadcrumbList` for Google search hierarchy
- Custom OpenGraph cards, Twitter large summary cards, and canonical tags.

### 5. Full Admin Control Panel (`/admin`)
- **Dashboard Overview**: Key metrics (total posts, draft vs published, views, subscribers, active AdSense slots).
- **Rich Post Editor**:
  - Live character counters for SEO titles (≤60) and Meta descriptions (≤160)
  - Dual English & Bengali tabs
  - Formatting toolbar (H2, H3, Bold, Italic, Quotes, Lists, Callouts, AdSense slots)
  - Affiliate item builder with custom ratings and pros/cons lists
- **Categories Manager**: Add, edit, and color-code topical hubs.
- **Monetization Settings**: Live toggle for Google AdSense Client ID, unit slot IDs, and Muse API tokens.

---

## 🔑 Default Credentials & API Keys

| Parameter | Value | Location |
|---|---|---|
| **Admin Portal** | `http://localhost:3000/admin` | `/admin/login` |
| **Admin Email** | `admin@protechpulse.com` | `.env.local` |
| **Admin Password** | `PTP_Admin_!_1-spk0GZ_Bn2_3j` | `.env.local` |
| **Muse API Key** | Set via `MUSE_API_KEY` env var | Header: `X-API-KEY` |
| **Interactive API Docs**| `http://localhost:3000/api/docs` | Public sandbox |

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Next.js 14.2 (App Router with Server & Client Component separation)
- **Styling**: Tailwind CSS + Typography + Lucide React Icons
- **Database**: Hybrid architecture — Supabase PostgreSQL schema provided (`supabase/schema.sql`) with seamless local atomic JSON fallback (`data/database.json`) for zero-configuration instant local development.
- **State & Internationalization**: Custom React Language Context with localStorage persistence.

---

## 📡 Muse AI Agent API Quickstart

### 1. Create a Post via cURL:
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: <your-muse-api-key>" \
  -d '{
    "title": "Top 5 AI Coding Assistants in 2026: Benchmark and Cost Review",
    "title_bn": "২০২৬ সালের সেরা ৫টি এআই কোডিং অ্যাসিস্ট্যান্ট: পারফরম্যান্স ও খরচ রিভিউ",
    "content": "<h2>Overview</h2><p>Comprehensive evaluation of agentic coding companions...</p>",
    "category_id": "cat-tech-ai",
    "tags": ["AI Coding", "Developer Tools", "Cursor"],
    "status": "published",
    "language": "both",
    "is_featured": true
  }'
```

### 2. Python Agent Integration:
```python
import requests

url = "http://localhost:3000/api/posts"
headers = {
    "Content-Type": "application/json",
    "X-API-KEY": os.environ.get("MUSE_API_KEY")
}
payload = {
    "title": "M4 Max vs Core Ultra 9: Local LLM Quantization Benchmark",
    "content": "<h2>Benchmark Findings</h2><p>Local inference latency tests...</p>",
    "category_id": "cat-gadget-reviews",
    "status": "published"
}

response = requests.post(url, json=payload, headers=headers)
print("Status:", response.status_code)
print("Published URL:", response.json()["urls"]["public_url"])
```

---

## 🌐 Supabase Integration (Optional Production Step)

To connect your hosted Supabase project:
1. Open your Supabase Dashboard SQL Editor.
2. Copy and execute the contents of `supabase/schema.sql`.
3. Add your Supabase credentials to `.env.local` or Vercel Environment Variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
ProTechPulse will automatically detect the connection and persist directly to your cloud PostgreSQL database.
