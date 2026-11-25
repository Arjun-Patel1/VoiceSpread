import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export const metadata: Metadata = {
  title: 'Top AuthoredUp Alternative for Technical Founders (2026) — VoiceSpread',
  description:
    'Compare AuthoredUp vs VoiceSpread. Learn why technical founders and CTOs choose 60-second Telegram voice notes and 1080x1350 vector PDFs over manual formatting extensions.',
  keywords: [
    'AuthoredUp alternative',
    'AuthoredUp alternatives',
    'AuthoredUp vs VoiceSpread',
    'best LinkedIn tools for tech founders',
    'voice to LinkedIn carousel',
    'LinkedIn preview editor alternative',
    'automated LinkedIn ghostwriter',
  ],
};

const COMPARISON_ROWS = [
  {
    feature: 'Content Intake Method',
    voicespread: '✓ 60s Spoken Voice Note on Telegram (hands-free)',
    authoredup: '✗ Manual desktop keyboard typing inside Chrome extension',
    whyItMatters: 'Founders have 10x more spoken insights while walking than sitting typing prompts.',
  },
  {
    feature: 'Visual Asset & Carousel Creation',
    voicespread: '✓ Instant 1080×1350 Vector PDF Carousels (0px blur)',
    authoredup: '✗ None (text-only preview; requires Canva/Figma for PDFs)',
    whyItMatters: 'Vector PDF carousels generate 3.8x higher dwell time on LinkedIn mobile viewports.',
  },
  {
    feature: 'AI Anti-Slop Quality Gate',
    voicespread: '✓ Strict Dual-Pass Critic (Score ≥ 8.0; 140+ AI cliches banned)',
    authoredup: '✗ None (you must write or bring your own prompts)',
    whyItMatters: 'Technical audiences instantly unfollow generic AI platitudes and corporate buzzwords.',
  },
  {
    feature: 'Mobile & On-the-Go Workflow',
    voicespread: '✓ 1-Tap Telegram Review Card while commuting',
    authoredup: '▲ Desktop Chrome extension dependent',
    whyItMatters: 'Busy executives can review, edit, and approve posts in 15 seconds from their phone.',
  },
  {
    feature: 'Omnichannel Distribution',
    voicespread: '✓ Synchronized 𝕏 terminal threads paired with LinkedIn',
    authoredup: '✗ LinkedIn-only focus',
    whyItMatters: 'Founders maintain dual-platform presence without duplicating drafting time.',
  },
  {
    feature: 'Primary Target Audience',
    voicespread: '✓ Technical founders, CTOs & engineering leaders',
    authoredup: '▲ Copywriters, sales creators & manual LinkedIn writers',
    whyItMatters: 'Preserves deep architectural nuance without dumbing down technical language.',
  },
];

const FAQS = [
  {
    q: 'How does VoiceSpread differ from AuthoredUp?',
    a: 'AuthoredUp is a browser extension designed for desktop writers who manually draft, format, and preview LinkedIn posts. VoiceSpread is an autonomous voice-to-social ghostwriting pipeline for busy technical founders who speak their ideas while walking. VoiceSpread automatically turns 60-second voice notes into 1080x1350 vector PDF carousels and X threads with strict anti-slop quality gates.',
  },
  {
    q: 'Can VoiceSpread replace AuthoredUp for LinkedIn post previewing?',
    a: 'Yes. VoiceSpread includes a native interactive Web Studio with pixel-perfect LinkedIn and mobile preview modes, plus automatic slide-by-slide PDF carousel rendering, eliminating the need for a separate formatting extension.',
  },
  {
    q: 'Does VoiceSpread use browser extensions or cookies?',
    a: 'No. Unlike Chrome extensions that carry risk of session cookie invalidation, VoiceSpread integrates exclusively through official LinkedIn REST API v2 OAuth 2.0 endpoints, ensuring 100% compliance and zero account ban risks.',
  },
];

export default function AuthoredUpAlternativePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <VoiceSpreadLogo iconOnly height={32} />
            <span className="font-extrabold text-xl text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
              Alternative Guide
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition">
              ← Back to Overview
            </Link>
            <Link
              href="/signup"
              className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-950 hover:bg-blue-600 text-white transition shadow-sm"
            >
              Start Free Trial →
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            <span>2026 Competitive Teardown</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            The AuthoredUp Alternative for Founders Who Hate Manual Typing
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Why engineering leaders and startup executives are switching from desktop formatting extensions to hands-free 60-second Telegram voice notes and 1080×1350 vector PDFs.
          </p>
        </div>

        {/* BLUF Summary Box */}
        <div className="mt-12 rounded-2xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8 space-y-3">
          <div className="text-xs font-bold font-mono text-blue-900 uppercase tracking-wider">
            Key Takeaways &bull; Why Founders Choose VoiceSpread over AuthoredUp
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
            While <strong className="text-slate-900">AuthoredUp</strong> is built as a desktop Chrome extension for writers who manually type and format text drafts, <strong className="text-slate-900">VoiceSpread</strong> is an autonomous ghostwriting pipeline built for busy founders who talk while walking. VoiceSpread captures raw voice memos via Telegram, eliminates corporate buzzwords through an automated dual-pass anti-slop critic ($\ge 8.0$), and generates crisp 1080×1350 vector PDF carousels in under 15 seconds.
          </p>
        </div>

        {/* Feature Comparison Table */}
        <div className="mt-14 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              VoiceSpread vs. AuthoredUp: Feature-by-Feature Comparison
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              An architectural breakdown for founders and technical leaders.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono text-slate-600 uppercase">
                    <th className="py-3.5 px-4 font-bold">Capability</th>
                    <th className="py-3.5 px-4 font-extrabold text-blue-600 bg-blue-50/50">VoiceSpread</th>
                    <th className="py-3.5 px-4 font-semibold text-slate-500">AuthoredUp</th>
                    <th className="py-3.5 px-4 font-semibold text-slate-600 hidden md:table-cell">Why It Matters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-4 font-bold text-slate-900">{row.feature}</td>
                      <td className="py-4 px-4 font-semibold text-emerald-700 bg-blue-50/20">{row.voicespread}</td>
                      <td className="py-4 px-4 text-slate-600">{row.authoredup}</td>
                      <td className="py-4 px-4 text-xs text-slate-500 hidden md:table-cell">{row.whyItMatters}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4 max-w-3xl mx-auto">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Card */}
        <div className="mt-16 rounded-3xl bg-slate-950 p-8 sm:p-12 text-center text-white space-y-5 border border-slate-800 shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Stop typing prompts. Speak your insights.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Try VoiceSpread free for 7 days. Record a 60-second voice note on Telegram and get your first 1080×1350 vector carousel in 15 seconds.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-sm text-white transition shadow-lg shadow-blue-600/30"
            >
              Start Free Trial &rarr;
            </Link>
            <Link
              href="/guide"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-sm text-slate-300 transition"
            >
              Read Architecture Guide
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
