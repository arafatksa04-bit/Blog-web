import { Post, Category, SiteSettings } from '@/types';

export const initialCategories: Category[] = [
  {
    id: 'cat-tech-ai',
    name: 'Technology & AI',
    name_bn: 'প্রযুক্তি ও কৃত্রিম বুদ্ধিমত্তা',
    slug: 'technology-ai',
    description: 'Deep dives into artificial intelligence, LLM agents, and next-gen software architectures.',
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
    description: 'Expert buyer guides, benchmarks, and hands-on reviews for smart electronics and creator gear.',
    description_bn: 'সেরা ল্যাপটপ, ক্যামেরা, অডিও গিয়ার এবং স্মার্ট ডিভাইসের নিরপেক্ষ রিভিউ ও সেরা ডিল।',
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
    description: 'Actionable strategies for Google AdSense optimization, high CPC niches, and passive income.',
    description_bn: 'গুগল অ্যাডসেন্স অনুমোদন, হাই-সিপিসি নিশ সিলেক্ট ও প্যাসিভ ইনকাম বৃদ্ধির প্রমাণিত কৌশল।',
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
    description: 'High-converting affiliate marketing blueprints, comparison tables, and recurring commission programs.',
    description_bn: 'অ্যামাজন অ্যাসোসিয়েটস, হাই-টিকেটিং সফটওয়্যার অ্যাফিলিয়েট ও কমিশন বৃদ্ধির পূর্ণাঙ্গ কৌশল।',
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
    description: 'Speed tested hosting benchmarks, keyword research tools, and site speed optimization tutorials.',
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
  site_tagline: 'Tech Insights, High-Value Affiliate Guides & Online Wealth Strategies',
  site_tagline_bn: 'প্রযুক্তি সংবাদ, অনলাইন আয় গাইড এবং গ্যাজেট রিভিউ',
  site_description: 'ArthoVerse is a premier digital publication delivering rigorous tech hardware reviews, autonomous AI workflows, and tested strategies for online monetization.',
  site_description_bn: 'অর্থভার্স হলো প্রযুক্তি, স্মার্ট গ্যাজেট রিভিউ, গুগল অ্যাডসেন্স ও অ্যাফিলিয়েট মার্কেটিং বিষয়ক একটি আধুনিক ডিজিটাল ম্যাগাজিন।',
  site_url: 'https://arthoverse.vercel.app',
  adsense_client_id: 'ca-pub-9876543210123456',
  adsense_enabled: true,
  demo_ads_enabled: true, // Shows preview placeholders when live publisher ID isn't active
  ga_measurement_id: 'G-ABC123XYZ',
  google_search_console_code: '',
  muse_api_key: 'YOUR_MUSE_API_KEY',
  default_language: 'en',
  affiliate_disclaimer: 'We may earn an affiliate commission when you purchase through links on our site at no additional cost to you. We only recommend products we test and stand behind.',
  affiliate_disclaimer_bn: 'আমাদের ওয়েবসাইটের অ্যাফিলিয়েট লিংকের মাধ্যমে পণ্য কিনলে আমরা সামান্য কমিশন পেতে পারি, যা এই সাইটটি বিনামূল্যে সচল রাখতে সহায়তা করে।',
  contact_email: 'editorial@arthoverse.com',
  social_links: {
    facebook: 'https://facebook.com/arthoverse',
    twitter: 'https://twitter.com/arthoverse',
    youtube: 'https://youtube.com/@arthoverse',
    linkedin: 'https://linkedin.com/company/arthoverse',
    telegram: 'https://t.me/protechpulse'
  }
};
