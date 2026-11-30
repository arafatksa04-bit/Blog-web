import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Globe, Code, Layers } from 'lucide-react';

export const metadata = {
  title: 'Public Read API Documentation | ArthoVerse',
  description: 'Public read-only REST API endpoints for accessing published articles and categories on ArthoVerse.',
  robots: 'noindex, nofollow'
};

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Public Read API Reference
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Standard read-only REST endpoints for public syndication and search crawlers.
              </p>
            </div>
          </div>
        </div>

        {/* Overview Box */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Read-Only Access Policy
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            All public endpoints return published articles and taxonomies in JSON format. Write access and management endpoints are strictly restricted to authenticated server environments.
          </p>
        </div>

        {/* Endpoint 1: GET /api/posts */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              GET
            </span>
            <code className="text-sm font-mono text-white font-semibold">/api/posts</code>
          </div>
          <p className="text-xs text-slate-300">
            Retrieve paginated published articles. Returns public metadata, category associations, and excerpts.
          </p>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Query Parameters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-blue-400">category</span>: <span className="text-slate-400">Filter by category slug</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-blue-400">search</span>: <span className="text-slate-400">Search text in title/content</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-blue-400">limit</span>: <span className="text-slate-400">Results per page (default: 50)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-blue-400">offset</span>: <span className="text-slate-400">Pagination offset (default: 0)</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Example Request</h3>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto">
{`curl -s https://arthoverse.vercel.app/api/posts?limit=10`}
            </pre>
          </div>
        </div>

        {/* Endpoint 2: GET /api/categories */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              GET
            </span>
            <code className="text-sm font-mono text-white font-semibold">/api/categories</code>
          </div>
          <p className="text-xs text-slate-300">
            Retrieve all active editorial categories with bilingual labels and slugs.
          </p>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Example Request</h3>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto">
{`curl -s https://arthoverse.vercel.app/api/categories`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
