'use client';

import React from 'react';
import Link from 'next/link';

interface HeroProps {
  onSeeHowItWorks?: () => void;
}

export function Hero({ onSeeHowItWorks }: HeroProps) {
  return (
    <section className="relative w-full pt-10 pb-10 sm:pt-24 sm:pb-20 overflow-hidden">
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="space-y-5 sm:space-y-6 max-w-3xl mx-auto flex flex-col items-center">
          {/* Tag Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 shadow-xs max-w-full text-center">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse flex-shrink-0" />
            <span className="truncate sm:whitespace-normal">⚡ Autonomous Executive Ghostwriting Engine</span>
          </div>

          {/* Core Master Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.08] sm:leading-[1.06]">
            Talk for 60 seconds.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">
              Ship LinkedIn & 𝕏 authority.
            </span>
          </h1>

          {/* Subline */}
          <p className="text-sm sm:text-xl text-slate-600 font-normal leading-relaxed max-w-2xl px-1 sm:px-0">
            Turn raw spoken voice notes on Telegram into high-signal{' '}
            <strong className="text-slate-800 font-semibold">1080×1350 vector PDF carousels</strong> and{' '}
            <strong className="text-slate-800 font-semibold">𝕏 threads</strong>. Audited by a strict anti-slop quality gate and approved in one tap.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full sm:w-auto">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <span>Start 14-Day Founder Trial</span>
              <span>→</span>
            </Link>

            <a
              href="#sandbox"
              onClick={onSeeHowItWorks}
              className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-xl font-bold text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex items-center justify-center gap-2"
            >
              <span>▷ Hear Raw Voice → Post Demo</span>
            </a>
          </div>

          {/* Social Proof / Trust Indicators */}
          <div className="pt-3 sm:pt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="text-emerald-600 font-bold">✓</span> 1-Tap Telegram Voice Intake
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-emerald-600 font-bold">✓</span> 1080×1350 Vector PDF Carousels
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-emerald-600 font-bold">✓</span> 𝕏 Terminal Threads
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-emerald-600 font-bold">✓</span> No credit card required
            </span>
          </div>

          {/* Security & Official API Safety Trust Bar */}
          <div className="pt-2 flex flex-col items-center gap-2 w-full">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-2xl sm:rounded-full text-[10px] sm:text-[11px] font-mono font-medium bg-slate-100/90 border border-slate-200 text-slate-700 shadow-2xs max-w-full text-center">
              <span className="text-emerald-600 font-bold flex items-center gap-1">🛡️ Official Partner OAuth APIs</span>
              <span className="hidden sm:inline">•</span>
              <span>Zero Web Scraping</span>
              <span className="hidden sm:inline">•</span>
              <span>Zero Shadowban Risk</span>
              <span className="hidden sm:inline">•</span>
              <span>Zero AI Training Retention</span>
            </div>
            <p className="text-[11px] text-slate-500 font-sans px-2 text-center">
              ⚡ <b>1-Tap Mobile Sign-Off Default:</b> Nothing ever posts to LinkedIn or 𝕏 without your explicit Telegram tap unless you deliberately enable Autonomous Mode.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-slate-500 font-medium pt-0.5">
              <span className="flex items-center gap-1 text-slate-700">
                <span className="text-blue-600 font-bold">●</span> Personal Profiles &amp; Verified Company Pages
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center gap-1 text-slate-700">
                <span className="text-blue-600 font-bold">●</span> 50+ Languages &amp; Regional Accents Supported
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
