'use client';

import React from 'react';

interface ExecutiveSummaryProps {
  onOpenVideo?: () => void;
}

export function ExecutiveSummary({ onOpenVideo }: ExecutiveSummaryProps) {
  return (
    <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10">
      <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/70 via-white to-indigo-50/50 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-blue-100/80 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900 font-mono">
              Executive Summary • VoiceSpread at a Glance
            </span>
          </div>
          {onOpenVideo && (
            <button
              type="button"
              onClick={onOpenVideo}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 bg-white hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition shadow-xs cursor-pointer"
            >
              <span>▷ Watch 90s Engine Walkthrough</span>
            </button>
          )}
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-4 font-normal">
          <strong className="text-slate-900 font-semibold">VoiceSpread</strong> is an autonomous voice-to-content pipeline engineered for technical founders, CTOs, and engineering leaders who want compounding organic distribution on LinkedIn and 𝕏 without spending 4 hours a week writing prompts or paying $5,000/mo to human agencies.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="p-3.5 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">01 Spoken Intake</div>
            <div className="text-sm font-bold text-slate-900 mt-1">60s Raw Voice Notes</div>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Speak naturally into Telegram or browser. Audio cadence and technical metrics preserved; filler words removed.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">02 Form Factor</div>
            <div className="text-sm font-bold text-slate-900 mt-1">1080×1350 Vector PDFs</div>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Crisp vector PDF decks scaled for the 2026 LinkedIn mobile viewport algorithm + paired 𝕏 terminal threads.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">03 Quality Control</div>
            <div className="text-sm font-bold text-slate-900 mt-1">Dual-Pass Anti-Slop Gate</div>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Strict automated critic ($Score \ge 8.0$) bars 140+ AI cliches and generic marketing platitudes before review.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">04 Founder ROI</div>
            <div className="text-sm font-bold text-slate-900 mt-1">$49–$149/mo Software</div>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Replaces $60,000/yr agency retainers and 3+ hours/week of Zoom interview calls with a 60-second Telegram tap.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

