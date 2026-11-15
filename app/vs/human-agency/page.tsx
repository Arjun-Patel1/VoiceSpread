import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export const metadata: Metadata = {
  title: 'VoiceSpread vs. $5,000/mo Ghostwriting Agency (2026 Comparison)',
  description:
    'Compare VoiceSpread to hiring a traditional human ghostwriting agency. See why technical founders save $58,000/year and 3+ hours per week with autonomous voice-to-vector pipelines.',
  keywords: [
    'ghostwriting agency vs software',
    'executive ghostwriting cost',
    'hire LinkedIn ghostwriter vs AI',
    'VoiceSpread vs ghostwriting agency',
    'B2B founder ghostwriting',
  ],
};

export default function VsHumanAgencyPage() {
  const COST_BREAKDOWN = [
    {
      category: 'Annual Financial Cost',
      agency: '$60,000 / year ($5,000/mo retainer)',
      voicespread: '$1,788 / year ($149/mo Founder Pro)',
      delta: 'Save $58,212 / year (97% reduction)',
    },
    {
      category: 'Founder Time Required',
      agency: '3+ Hours / week (interviews, review drafts)',
      voicespread: '<5 Minutes / week (60s Telegram memo)',
      delta: 'Reclaim ~150 hours / year of executive time',
    },
    {
      category: 'Technical Accuracy & Tone',
      agency: 'Subjective junior copywriter (often misquotes code/architecture)',
      voicespread: 'Exact spoken voice extracted + BrandBrain technical positioning',
      delta: 'Zero hallucinated technical opinions',
    },
    {
      category: 'Visual Asset Creation',
      agency: '3–5 day turnaround from offshore Figma designer',
      voicespread: 'Instant 1080×1350 vector PDF carousels in 15 seconds',
      delta: 'Real-time turnaround vs multi-day wait',
    },
    {
      category: 'Contract & Lock-in',
      agency: '3 to 6-month minimum lock-in commitment',
      voicespread: 'Month-to-month, cancel anytime with 1 click',
      delta: 'Zero risk, zero lock-in',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Sticky Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <VoiceSpreadLogo iconOnly height={32} />
            <span className="font-extrabold text-xl text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
              Agency Comparison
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

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            <span>Executive Teardown &bull; Agency vs. Autonomous</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            VoiceSpread vs. $5,000/mo Traditional Ghostwriting Agency
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Why Series A founders, DevTools CEOs, and technical executives are replacing bloated marketing agencies with a 60-second Telegram voice engine.
          </p>
        </div>

        {/* Quick Answer Summary Box */}
        <div className="mt-12 rounded-2xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8 space-y-3">
          <div className="text-xs font-bold font-mono text-blue-900 uppercase tracking-wider">
            Executive Summary &bull; The Cost & Time Reality
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
            Hiring a traditional boutique ghostwriting agency costs between <strong className="text-slate-900">$3,500 and $7,000 per month ($42k–$84k/yr)</strong> and requires weekly 45-minute Zoom interviews, leaving technical founders frustrated when junior copywriters butcher complex infrastructure details. <strong className="text-slate-900">VoiceSpread</strong> replaces that bloated process with a direct spoken voice pipeline ($149/mo) that preserves your exact spoken vocabulary, generates 1080×1350 vector PDFs in 15 seconds, and requires less than 5 minutes a week.
          </p>
        </div>

        {/* Cost Comparison Table */}
        <div className="mt-14 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              The Math: Agency Retainer vs. VoiceSpread
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Direct comparison of cost, founder time, and turnaround latency.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono text-slate-600 uppercase">
                    <th className="py-3.5 px-4 font-bold">Category</th>
                    <th className="py-3.5 px-4 font-extrabold text-blue-600 bg-blue-50/50">VoiceSpread ($149/mo)</th>
                    <th className="py-3.5 px-4 font-semibold text-slate-500">Traditional Agency ($5,000/mo)</th>
                    <th className="py-3.5 px-4 font-semibold text-emerald-700 hidden md:table-cell">The Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COST_BREAKDOWN.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-4 font-bold text-slate-900">{row.category}</td>
                      <td className="py-4 px-4 font-semibold text-emerald-700 bg-blue-50/20">{row.voicespread}</td>
                      <td className="py-4 px-4 text-slate-600">{row.agency}</td>
                      <td className="py-4 px-4 text-xs font-bold text-emerald-600 hidden md:table-cell">{row.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Conversion CTA */}
        <div className="mt-16 rounded-3xl bg-slate-950 p-8 sm:p-12 text-center text-white space-y-5 border border-slate-800 shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Save $58,000 a year and ship true engineering authority
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
            Try the zero-signup interactive sandbox right now or start a 14-day free founder trial.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/signup"
              className="px-7 py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25 transition hover:scale-[1.02]"
            >
              Start 14-Day Free Trial →
            </Link>
            <Link
              href="/#sandbox"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/15 text-white border border-white/10 transition"
            >
              Test Live Simulator First
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} VoiceSpread. Built for founders who demand high signal with zero slop.</p>
      </footer>
    </div>
  );
}

