import React from 'react';
import { Metadata } from 'next';
import { ShieldAlert, CheckCircle, ExternalLink, Award } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Affiliate Marketing Disclosure & Editorial Independence',
  description: 'Our full FTC affiliate disclosure policy explaining how ArthoVerse earns revenue through affiliate links without extra cost to readers.',
  alternates: { canonical: 'https://arthoverse.vercel.app/affiliate-disclosure' }
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-amber-500/10 border border-amber-500/20 p-8 sm:p-10 mb-10">
          <div className="flex items-center space-x-3 text-amber-600 dark:text-amber-400 font-bold mb-3">
            <ShieldAlert className="w-6 h-6" />
            <span className="uppercase text-xs tracking-wider">FTC Compliance Statement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Affiliate & Commercial Disclosure
          </h1>
          <p className="mt-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            Last Updated: 2026. At ArthoVerse, our primary commitment is to our readers. We believe in complete transparency regarding how our publication sustains its operations, lab equipment, and independent journalism.
          </p>
        </div>

        <div className="article-prose space-y-6">
          <h2>1. What Are Affiliate Links?</h2>
          <p>
            Some links on ArthoVerse are affiliate links. This means that if you click on a product or service link and complete a purchase or subscription, ArthoVerse may earn an affiliate commission from the merchant at <strong>zero additional cost to you</strong>.
          </p>
          <p>
            In many cases, our affiliate partnerships allow us to provide exclusive discount codes, extended trial periods, or bonus credits (such as cloud GPU credits or subscription discounts) that are not available to the general public.
          </p>

          <h2>2. Editorial Independence & Testing Integrity</h2>
          <p>
            Our editorial ratings, benchmark results, and product recommendations are 100% independent. We do not accept payment in exchange for favorable reviews, higher benchmark rankings, or inclusion in our buyer&apos;s guides.
          </p>
          <ul>
            <li>
              <strong>Hands-on Benchmarking:</strong> Laptops and hardware are tested locally with deterministic workloads (e.g. Llama 3 70B quantization, Blender 3D rendering, thermal throttling loops).
            </li>
            <li>
              <strong>Negative Reviews When Deserved:</strong> If a product suffers from high fan noise, thermal throttling, poor battery life, or questionable software policies, we disclose it explicitly in our &quot;Cons&quot; section.
            </li>
            <li>
              <strong>Equal Treatment:</strong> We review and recommend products even when no affiliate program exists for them if they represent the best choice for developers and tech enthusiasts.
            </li>
          </ul>

          <h2>3. Affiliate Networks We Work With</h2>
          <p>
            ArthoVerse participates in various affiliate programs, including but not limited to:
          </p>
          <ul>
            <li>Amazon Services LLC Associates Program</li>
            <li>Direct Developer Tools & AI SaaS Partnerships (e.g. Cursor, Anthropic API, GitHub Copilot)</li>
            <li>Cloud & Infrastructure Provider Referral Programs (Google Cloud, AWS, DigitalOcean)</li>
            <li>Electronics & Hardware Retailers (B&amp;H Photo, Best Buy, Newegg)</li>
          </ul>

          <h2>4. Google AdSense & Display Advertising</h2>
          <p>
            In addition to affiliate links, ArthoVerse displays advertisements served by Google AdSense and trusted advertising networks. These advertisements are clearly labeled with &quot;Advertisement&quot; or &quot;Ad by Google&quot; badges. We do not control the specific commercial creatives chosen dynamically by Google based on contextual relevancy.
          </p>

          <h2>5. Bengali Community Disclosure (বাংলায় নোটিশ)</h2>
          <p>
            অর্থভার্স (ArthoVerse)-এ প্রকাশিত কিছু প্রোডাক্ট রিভিউ ও লিংকের মধ্যে অ্যাফিলিয়েট লিংক অন্তর্ভুক্ত থাকতে পারে। এর অর্থ হলো, আপনি যদি সেই লিংকের মাধ্যমে কোনো গ্যাজেট বা সফটওয়্যার সাবস্ক্রিপশন ক্রয় করেন, তবে আমরা মার্চেন্ট থেকে একটি নির্দিষ্ট কমিশন পেতে পারি। এর জন্য আপনার কোনো অতিরিক্ত খরচ হবে না। আমাদের ল্যাব টেস্টিং ও রিভিউ সম্পূর্ণ নিরপেক্ষ ও বস্তুনিষ্ঠ।
          </p>

          <h2>6. Questions or Inquiries</h2>
          <p>
            If you have any questions regarding our affiliate relationships, advertising policies, or testing procedures, please feel free to <Link href="/contact" className="text-blue-600 underline">contact our editorial team</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
