'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'published' | 'trends'>('pending');

  const demoPosts = [
    {
      id: 'post_1',
      title: 'Premature Abstraction in Early Stage SaaS',
      archetype: 'CONTRARIAN',
      status: 'PENDING_APPROVAL',
      preview: 'Most founders scale before finding product-market fit. Here is the contrarian truth about technical debt...',
      createdAt: 'Today, 11:30 AM',
      slidesCount: 5,
    },
    {
      id: 'post_2',
      title: 'How We Solved Customer Churn with Voice Notes',
      archetype: 'STORY',
      status: 'PUBLISHED',
      preview: 'I almost crashed our launch last year by ignoring direct founder-led feedback loops...',
      createdAt: 'Yesterday, 4:15 PM',
      slidesCount: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
              G
            </div>
            <span className="font-bold text-lg text-white tracking-tight">Go-Online</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Founder Voice
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/onboarding"
              className="text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Positioning &amp; BrandBrain
            </Link>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Telegram Connected
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-900 border border-blue-500/20 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="max-w-2xl relative z-10 space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Founder Content Operations
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Send raw 15–60s voice notes to your Telegram bot. Go-Online transcribes, writes 3 high-status archetypes, renders 1080x1350 PDF carousels, and publishes to LinkedIn on your 1-tap approval.
            </p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-400">Pending Approvals</span>
            <div className="text-3xl font-bold text-white">1</div>
            <p className="text-[11px] text-blue-400">Waiting for 1-tap approval in Telegram</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-400">Published Posts</span>
            <div className="text-3xl font-bold text-white">12</div>
            <p className="text-[11px] text-emerald-400">Auto-published with delayed first comments</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-400">Active Tone Rules</span>
            <div className="text-3xl font-bold text-white">4 / 12</div>
            <p className="text-[11px] text-purple-400">Learned via Levenshtein editing loop</p>
          </div>
        </div>

        {/* Tab Switcher & Post List */}
        <div className="space-y-4">
          <div className="flex gap-2 border-b border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                activeTab === 'pending'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Pending Approval (1)
            </button>
            <button
              onClick={() => setActiveTab('published')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                activeTab === 'published'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              Published Posts
            </button>
          </div>

          <div className="space-y-3">
            {demoPosts
              .filter((p) => (activeTab === 'pending' ? p.status === 'PENDING_APPROVAL' : p.status === 'PUBLISHED'))
              .map((post) => (
                <div
                  key={post.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-700 transition"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {post.archetype}
                      </span>
                      <span className="text-xs text-slate-500">• {post.createdAt}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white">{post.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{post.preview}</p>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Link
                      href={`/editor/${post.id}`}
                      className="text-xs font-semibold px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition text-center flex-1 sm:flex-initial"
                    >
                      Inline Editor ✏️
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </main>
    </div>
  );
}
