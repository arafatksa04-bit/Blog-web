import React from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Users, 
  Eye, 
  FolderTree, 
  DollarSign, 
  Bot, 
  Plus, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { getPosts, getCategories, getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const { posts, total } = await getPosts({ status: 'all', limit: 10 });
  const categories = await getCategories();
  const settings = await getSettings();

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const totalViews = posts.reduce((sum, p) => sum + (p.view_count || 0), 0);

  const stats = [
    {
      title: 'Total Blog Posts',
      value: total,
      sub: `${publishedCount} Published • ${draftCount} Drafts`,
      icon: FileText,
      color: 'text-blue-400 bg-blue-500/10'
    },
    {
      title: 'Estimated Pageviews',
      value: totalViews.toLocaleString(),
      sub: 'All time traffic',
      icon: Eye,
      color: 'text-emerald-400 bg-emerald-500/10'
    },
    {
      title: 'Active Categories',
      value: categories.length,
      sub: 'Bilingual topics indexed',
      icon: FolderTree,
      color: 'text-purple-400 bg-purple-500/10'
    },
    {
      title: 'Monetization Engine',
      value: settings.adsense_demo_mode ? 'Demo Mode' : 'Live Script',
      sub: `${settings.adsense_client_id.substring(0, 14)}...`,
      icon: DollarSign,
      color: 'text-amber-400 bg-amber-500/10'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-semibold text-blue-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Operational Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Editorial & Monetization Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Publish high-ranking SEO content, track affiliate links, and monitor autonomous Muse AI posts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/posts/new"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Article</span>
          </Link>
          <Link
            href="/api/docs"
            className="px-3.5 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-indigo-400 rounded-xl text-xs font-mono transition flex items-center space-x-1.5"
          >
            <Bot className="w-4 h-4" />
            <span>Muse API</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{s.title}</span>
                <div className={`p-2 rounded-xl ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white mb-1">{s.value}</div>
              <p className="text-[11px] text-slate-500">{s.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Muse AI Agent Status Alert */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-blue-950/40 to-slate-900 border border-indigo-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">
              Muse AI Agent Ready for Automated Ingestion
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              API key securely active. Endpoints for auto-slugging, meta generation, and instant revalidation are enabled.
            </p>
          </div>
        </div>
        <Link
          href="/api/docs"
          className="shrink-0 px-3.5 py-1.5 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/30 rounded-lg text-xs font-semibold transition"
        >
          Open API Console
        </Link>
      </div>

      {/* Recent Posts Section */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Recent Articles</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Published and scheduled content across English & Bengali
            </p>
          </div>
          <Link
            href="/admin/posts"
            className="text-xs text-blue-400 hover:underline flex items-center gap-1"
          >
            <span>View All ({total})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase font-mono">
                <th className="py-3 px-5">Title & Language</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Monetization</th>
                <th className="py-3 px-4">Views</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-white max-w-sm truncate">
                      {post.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                      <span className="font-mono text-slate-400">/{post.slug}</span>
                      <span className="uppercase text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-blue-400 font-bold">
                        {post.language}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                    {post.category?.name || 'General'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        post.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : post.status === 'draft'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">
                    {post.affiliate_links && post.affiliate_links.length > 0 ? (
                      <span className="text-amber-400 font-medium">
                        {post.affiliate_links.length} Affiliate Items
                      </span>
                    ) : (
                      <span>AdSense only</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">
                    {post.view_count || 0}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="text-slate-400 hover:text-white inline-block p-1"
                      title="View Public Post"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold transition"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
