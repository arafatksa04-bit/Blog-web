import { Post, Category, SiteSettings } from '@/types';

export const initialCategories: Category[] = [
  {
    id: 'cat-tech-ai',
    name: 'Technology & AI',
    name_bn: 'প্রযুক্তি ও কৃত্রিম বুদ্ধিমত্তা',
    slug: 'technology-ai',
    description: 'Articles on artificial intelligence, automation, and modern software.',
    description_bn: 'আর্টিফিশিয়াল ইন্টেলিজেন্স, অটোমেশন এবং আধুনিক সফটওয়্যার সম্পর্কিত তথ্য ও বিশ্লেষণ।',
    image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    color: '#3b82f6',
    order_index: 1,
    post_count: 5
  },
  {
    id: 'cat-gadget-reviews',
    name: 'Gadget & Tech Reviews',
    name_bn: 'গ্যাজেট ও টেক রিভিউ',
    slug: 'gadget-reviews',
    description: 'Buyer guides and hands-on reviews for smart electronics and creator gear.',
    description_bn: 'সেরা ল্যাপটপ, ক্যামেরা, অডিও গিয়ার এবং স্মার্ট ডিভাইসের রিভিউ।',
    image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    color: '#f97316',
    order_index: 2,
    post_count: 4
  },
  {
    id: 'cat-online-income',
    name: 'Blogging & Online Income',
    name_bn: 'অনলাইন আয় ও ব্লগিং',
    slug: 'online-income',
    description: 'Strategies for Google AdSense, niche selection, and passive income.',
    description_bn: 'গুগল অ্যাডসেন্স অনুমোদন, হাই-সিপিসি নিশ সিলেক্ট ও প্যাসিভ ইনকাম বৃদ্ধির কৌশল।',
    image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    color: '#10b981',
    order_index: 3,
    post_count: 4
  },
  {
    id: 'cat-affiliate-marketing',
    name: 'Affiliate Marketing',
    name_bn: 'অ্যাফিলিয়েট মার্কেটিং',
    slug: 'affiliate-marketing',
    description: 'Affiliate marketing guides, comparison tables, and commission programs.',
    description_bn: 'অ্যাফিলিয়েট মার্কেটিং ও কমিশন বৃদ্ধির কৌশল।',
    image_url: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=800&q=80',
    color: '#8b5cf6',
    order_index: 4,
    post_count: 3
  },
  {
    id: 'cat-hosting-tools',
    name: 'Web Hosting & SEO Tools',
    name_bn: 'ওয়েব হোস্টিং ও এসইও টুলস',
    slug: 'hosting-tools',
    description: 'Guides on web hosting, keyword research tools, and site speed optimization.',
    description_bn: 'উচ্চ গতির ক্লাউড হোস্টিং, কিওয়ার্ড রিসার্চ সফটওয়্যার ও দ্রুত লোডিং ব্লগ তৈরির টিউটোরিয়াল।',
    image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    color: '#ec4899',
    order_index: 5,
    post_count: 2
  }
];

export const initialPosts: Post[] = [];

export const initialSettings: SiteSettings = {
  site_name: 'ArthoVerse',
  site_name_bn: 'অর্থভার্স',
  site_tagline: 'Tech guides, affiliate guides, and online income strategies',
  site_tagline_bn: 'প্রযুক্তি সংবাদ, অনলাইন আয় গাইড এবং গ্যাজেট রিভিউ',
  site_description: 'ArthoVerse is a digital publication covering tech hardware reviews, AI workflows, and strategies for online monetization.',
  site_description_bn: 'অর্থভার্স হলো প্রযুক্তি, স্মার্ট গ্যাজেট রিভিউ, গুগল অ্যাডসেন্স ও অ্যাফিলিয়েট মার্কেটিং বিষয়ক একটি আধুনিক ডিজিটাল ম্যাগাজিন।',
  // No real AdSense / GA4 IDs here. The previous seed values were fake
  // ('ca-pub-9876543210123456', 'G-ABC123XYZ') with demo ads enabled; any
  // code path reading db.settings would have served a fabricated publisher
  // ID. Real IDs come only from environment variables. Leave these empty
  // until a real ID exists.
  site_url: 'https://arthoverse.vercel.app',
  adsense_client_id: '',
  adsense_enabled: false,
  demo_ads_enabled: false,
  ga_measurement_id: '',
  google_search_console_code: '',
  muse_api_key: 'YOUR_MUSE_API_KEY',
  default_language: 'en',
  affiliate_disclaimer: 'We may earn an affiliate commission when you purchase through links on our site at no additional cost to you.',
  affiliate_disclaimer_bn: 'আমাদের ওয়েবসাইটের অ্যাফিলিয়েট লিংকের মাধ্যমে পণ্য কিনলে আমরা সামান্য কমিশন পেতে পারি, যা এই সাইটটি বিনামূল্যে সচল রাখতে সহায়তা করে।',
  contact_email: 'editorial@arthoverse.com',
  // No social profiles are listed: the previous links (facebook/twitter/
  // youtube/linkedin @arthoverse, t.me/protechpulse) are unverified and the
  // twitter profile 404s; the Telegram link also used the dead ProTechPulse
  // brand. Re-add only profiles that exist and belong to ArthoVerse.
  social_links: {}
};
