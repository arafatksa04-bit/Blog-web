import React from 'react';
import { Metadata } from 'next';
import { Sparkles, Cpu, Award, Globe, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About | Independent AI & Tech Benchmarks',
  description: 'Learn about ArthoVerse, our mission to deliver empirical AI hardware benchmarks, Google AdSense mastery, and bilingual tech journalism.',
  alternates: {
    canonical: 'https://arthoverse.vercel.app/about',
    languages: { en: 'https://arthoverse.vercel.app/about', 'x-default': 'https://arthoverse.vercel.app/about' }
  }
};

export default function AboutPage() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Independent Lab & Publication</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            About ArthoVerse
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Engineered for developers, creators, and digital entrepreneurs who demand empirical benchmarks, transparent monetization strategies, and bilingual access.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Cpu className="w-8 h-8 text-blue-500 mb-3" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              Deterministic Hardware Lab
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              We test local LLM inference speeds (tokens/sec), thermal throttling limits, and real battery curves instead of synthetic marketing claims.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Award className="w-8 h-8 text-emerald-500 mb-3" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              Monetization Blueprints
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Real case studies on Google AdSense CPC optimization, high-yield affiliate conversion architecture, and programmatic SEO.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <Globe className="w-8 h-8 text-indigo-500 mb-3" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              Bilingual Bengali & Global
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Bridging the global tech information gap by publishing first-class technical guides in both standard English and Bengali (বাংলা).
            </p>
          </div>
        </div>

        {/* Story */}
        <div className="article-prose space-y-6 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2>Our Mission</h2>
          <p>
            ArthoVerse was established to eliminate subjective hearsay from technical product purchases. In an era where AI models and laptop architectures change every quarter, technical professionals need reliable, verifiable data to inform their investments.
          </p>

          <h2>Autonomous Publishing with Muse AI</h2>
          <p>
            We also experiment with cutting-edge autonomous content publishing. Our integrated Muse AI Agent REST API enables automated ingestion of benchmark metrics, dynamic schema markup generation, and bilingual transliteration — demonstrating how modern media platforms can operate at peak speed without sacrificing editorial standards.
          </p>

          <h2>Connect With Us</h2>
          <p>
            Have a product you&apos;d like benchmarked, or an inquiry regarding our testing methods? Reach out via our <Link href="/contact" className="text-blue-600 underline">contact page</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
