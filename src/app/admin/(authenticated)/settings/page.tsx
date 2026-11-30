'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, Save, Check, AlertCircle, Key, Bot, ShieldCheck, Sparkles, RefreshCw } from 'lucide-react';
import { SiteSettings } from '@/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setSettings(data.data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': 'secret-admin-session-token-2026'
        },
        body: JSON.stringify(settings)
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Monetization & platform settings saved successfully!' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to save settings' });
      }
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="text-xs text-slate-400 py-10">Loading settings...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl pb-16">
      <div className="flex items-center justify-between pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white">Monetization & Engine Settings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure Google AdSense ad units, affiliate program defaults, and Muse AI Agent API tokens.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center space-x-2 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}
        >
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Google AdSense Configuration Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Google AdSense Configuration</h3>
            <p className="text-xs text-slate-400">
              Manage your publisher ID and unit placements across desktop & mobile.
            </p>
          </div>
        </div>

        {/* Demo Mode Toggle */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="font-bold text-xs text-white block">AdSense Demo / Preview Mode</span>
            <span className="text-[11px] text-slate-400">
              When enabled, displays realistic sample creatives so you can preview layout without triggering ad policy violations.
            </span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.adsense_demo_mode}
              onChange={(e) =>
                setSettings({ ...settings, adsense_demo_mode: e.target.checked })
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            AdSense Client ID (Publisher ID)
          </label>
          <input
            type="text"
            value={settings.adsense_client_id}
            onChange={(e) =>
              setSettings({ ...settings, adsense_client_id: e.target.value })
            }
            placeholder="ca-pub-XXXXXXXXXXXXXXXX"
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Header Leaderboard Slot ID (728×90)
            </label>
            <input
              type="text"
              value={settings.adsense_slot_leaderboard || ''}
              onChange={(e) =>
                setSettings({ ...settings, adsense_slot_leaderboard: e.target.value })
              }
              placeholder="e.g. 1029384756"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              In-Article Native Slot ID (Responsive)
            </label>
            <input
              type="text"
              value={settings.adsense_slot_in_article || ''}
              onChange={(e) =>
                setSettings({ ...settings, adsense_slot_in_article: e.target.value })
              }
              placeholder="e.g. 5647382910"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Sticky Sidebar Slot ID (300×600)
            </label>
            <input
              type="text"
              value={settings.adsense_slot_sidebar || ''}
              onChange={(e) =>
                setSettings({ ...settings, adsense_slot_sidebar: e.target.value })
              }
              placeholder="e.g. 9812736450"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Footer Ad Slot ID
            </label>
            <input
              type="text"
              value={settings.adsense_slot_footer || ''}
              onChange={(e) =>
                setSettings({ ...settings, adsense_slot_footer: e.target.value })
              }
              placeholder="e.g. 4738291056"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* Muse AI Agent API Credentials Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Muse AI Agent Authorization</h3>
            <p className="text-xs text-slate-400">
              Secret API key used by autonomous content agents to post and revalidate content.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Active Muse X-API-KEY
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="password"
              readOnly
              value="••••••••••••••••••••••••••••••••••••••••••••••••"
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-indigo-300 font-mono"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Agents pass this key in the header: <code className="text-blue-400">X-API-KEY: &lt;YOUR_MUSE_API_KEY&gt;</code>. Configure via Vercel environment variables.
          </p>
        </div>
      </div>

      {/* General Site Information */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
        <h3 className="font-bold text-white text-sm">Site Metadata & Branding</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Site Title
            </label>
            <input
              type="text"
              value={settings.site_name}
              onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Canonical Site URL
            </label>
            <input
              type="url"
              value={settings.site_url}
              onChange={(e) => setSettings({ ...settings, site_url: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Site Meta Description
          </label>
          <textarea
            rows={2}
            value={settings.site_description}
            onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
          />
        </div>
      </div>
    </form>
  );
}
