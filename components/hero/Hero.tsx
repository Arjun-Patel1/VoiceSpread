'use client';

import React from 'react';
import Link from 'next/link';

interface HeroProps {
  onSeeHowItWorks?: () => void;
}

export function Hero({ onSeeHowItWorks }: HeroProps) {
  return (
    <section className="relative w-full pt-16 pb-14 sm:pt-24 sm:pb-20 overflow-hidden">
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="space-y-6 max-w-3xl mx-auto flex flex-col items-center">
          {/* Tag Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>⚡ Autonomous Executive Ghostwriting Engine</span>
          </div>

          {/* Core Master Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.06]">
            Talk for 60 seconds.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700">
              Ship LinkedIn & 𝕏 authority.
            </span>
          </h1>

          {/* Subline */}
          <p className="text-base sm:text-xl text-slate-600 font-normal leading-relaxed max-w-2xl">
            Turn raw spoken voice notes on Telegram into high-signal{' '}
            <strong className="text-slate-800 font-semibold">1080×1350 vector PDF carousels</strong> and{' '}
            <strong className="text-slate-800 font-semibold">𝕏 threads</strong>. Audited by a strict anti-slop quality gate and approved in one tap.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/signup"
              className="px-8 py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all hover:scale-[1.02] flex items-center gap-2"
            >
              <span>Start 14-Day Founder Trial</span>
              <span>→</span>
            </Link>

            <a
              href="#sandbox"
              onClick={onSeeHowItWorks}
              className="px-7 py-3.5 rounded-xl font-bold text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex items-center gap-2"
            >
              <span>▷ Hear Raw Voice → Post Demo</span>
            </a>
          </div>

          {/* Social Proof / Trust Indicators */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-7 text-xs font-semibold text-slate-600">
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
          <div className="pt-2 flex flex-col items-center gap-2">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-medium bg-slate-100/90 border border-slate-200 text-slate-700 shadow-2xs">
              <span className="text-emerald-600 font-bold flex items-center gap-1">🛡️ Official Partner OAuth APIs</span>
              <span>•</span>
              <span>Zero Web Scraping</span>
              <span>•</span>
              <span>Zero Shadowban Risk</span>
              <span>•</span>
              <span>Zero AI Training Retention</span>
            </div>
            <p className="text-[11px] text-slate-500 font-sans">
              ⚡ <b>1-Tap Mobile Sign-Off Default:</b> Nothing ever posts to LinkedIn or 𝕏 without your explicit Telegram tap unless you deliberately enable Autonomous Mode.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-500 font-medium pt-0.5">
              <span className="flex items-center gap-1 text-slate-700">
                <span className="text-blue-600 font-bold">●</span> Personal Profiles &amp; Verified Company Pages
              </span>
              <span>•</span>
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
