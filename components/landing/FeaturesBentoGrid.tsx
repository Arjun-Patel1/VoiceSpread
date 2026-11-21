'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getClientSession } from '@/lib/client-session';

export function FeaturesBentoGrid() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const session = getClientSession();
    setIsLoggedIn(Boolean(session?.userId && session?.email));
  }, []);

  // Feature 1: Dual-Engine Active Tab
  const [enginePreview, setEnginePreview] = useState<'PERSONAL' | 'COMPANY'>('PERSONAL');

  // Feature 3: Carousel Theme Preset Switcher
  const [carouselTheme, setCarouselTheme] = useState<'SLATE' | 'VIOLET' | 'PAPER' | 'TERMINAL'>('SLATE');

  // Feature 5: Telegram Simulated Approval
  const [telegramStatus, setTelegramStatus] = useState<string | null>(null);

  // Feature 6: Levenshtein Slider
  const [editSimilarity, setEditSimilarity] = useState<number>(94);

  return (
    <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-100 scroll-mt-20">
      {/* Section Header */}
      <div className="text-center space-y-3 mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
          <span>⚡ The Full Autonomous Distribution Stack</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
          Beyond Voice Notes: A Complete Founder Media Engine
        </h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
          VoiceSpread isn’t just a transcription wrapper. It is a dual-engine autopilot, Satori PDF renderer,
          vector RAG memory, and Telegram control plane engineered for high-status technical distribution.
        </p>
      </div>

      {/* 6-Pillar Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

        {/* ===================================================================== */}
        {/* CARD 1: DUAL-ENGINE LINKEDIN ARCHITECTURE (8 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-8 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-sm hover:shadow-md transition space-y-5 sm:space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-lg font-bold flex-shrink-0">
                ⚡
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Dual-Engine Architecture
                </span>
                <h3 className="text-base sm:text-xl font-bold text-slate-900 mt-1">
                  Personal Engineering Profile vs. LinkedIn Company Page
                </h3>
              </div>
            </div>

            {/* Live Engine Switcher */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setEnginePreview('PERSONAL')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition cursor-pointer text-center ${
                  enginePreview === 'PERSONAL'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🧑‍💻 Personal (AI/ML)
              </button>
              <button
                type="button"
                onClick={() => setEnginePreview('COMPANY')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition cursor-pointer text-center ${
                  enginePreview === 'COMPANY'
                    ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🏢 Company (SaaS)
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Technical founders face a dilemma: your personal network wants raw database scars, system latency trade-offs,
            and code constructs, while prospective clients look to your Company Page for customer ROI, product releases,
            and case studies. VoiceSpread manages both autonomously with independent cadences, tone guardrails, and schedules.
          </p>

          {/* Interactive Live Post Simulation */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 gap-2">
              <div className="flex items-center gap-2 max-w-[70%] sm:max-w-none overflow-hidden">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-800 truncate">
                  {enginePreview === 'PERSONAL' ? 'DESTINATION: PERSONAL PROFILE (xxdXYq1BQb)' : 'DESTINATION: COMPANY PAGE (Org: 105849204)'}
                </span>
              </div>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold whitespace-nowrap">
                {enginePreview === 'PERSONAL' ? '3 posts/wk · 07:00 AM' : '5 posts/wk · 09:30 AM'}
              </span>
            </div>

            <div className="text-xs font-sans text-slate-800 leading-relaxed space-y-1.5">
              {enginePreview === 'PERSONAL' ? (
                <>
                  <p className="font-bold text-slate-900">
                    Why we replaced a 14-microservice mesh with a single PostgreSQL instance and pg-boss queues.
                  </p>
                  <p className="text-slate-600">
                    Premature abstraction kills early-stage velocity. We traded 450ms network hop latency and distributed tracing overhead for pure deterministic atomic transactions. Here is the operational benchmark...
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono font-bold">#SystemsEngineering</span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">#PostgreSQL</span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-mono font-bold">★ 9.4 Critic Score</span>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-bold text-slate-900">
                    How B2B SaaS teams turn 60-second voice memos into high-converting 5-slide PDF carousels.
                  </p>
                  <p className="text-slate-600">
                    The average technical founder spends 4 to 6 hours every week drafting thought leadership copy. VoiceSpread automates the entire ingestion-to-distribution pipeline, lowering cognitive tax by 94%...
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold">#SaaSGrowth</span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">#FounderProductivity</span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-mono font-bold">★ 9.1 Critic Score</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CARD 2: AUTONOMOUS SIGNAL MINING (4 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-4 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm hover:shadow-md transition space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">
              📡
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Zero Voice Needed
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                Autonomous Signal Mining
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Too busy to speak a note? The Autopilot agent scours engineering channels 24/7, extracts non-controversial
            telemetry, and cross-references your BrandBrain RAG to draft high-status takes before morning standup.
          </p>

          {/* Source Feed Stream */}
          <div className="space-y-2 pt-1 font-mono text-[11px]">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="flex items-center gap-1.5 text-slate-700 font-semibold truncate">
                <span className="text-amber-500 font-bold">Y</span> Hacker News Top #1
              </span>
              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">Mined</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="flex items-center gap-1.5 text-slate-700 font-semibold truncate">
                <span className="text-rose-500 font-bold">📄</span> arXiv AI Architecture
              </span>
              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">Mined</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="flex items-center gap-1.5 text-slate-700 font-semibold truncate">
                <span className="text-slate-900 font-bold">🐙</span> GitHub Trending
              </span>
              <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">Active</span>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CARD 3: SATORI 5-SLIDE PDF CAROUSEL ENGINE (6 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-6 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm hover:shadow-md transition space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg font-bold">
                📑
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  LinkedIn Algorithm Magnet
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  Satori 5-Slide 1080×1350 PDF Carousels
                </h3>
              </div>
            </div>

            {/* Theme Selector Pill */}
            <div className="flex items-center gap-1 text-[11px] font-bold bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setCarouselTheme('SLATE')}
                className={`px-2 py-0.5 rounded cursor-pointer ${carouselTheme === 'SLATE' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
              >
                Slate
              </button>
              <button
                type="button"
                onClick={() => setCarouselTheme('VIOLET')}
                className={`px-2 py-0.5 rounded cursor-pointer ${carouselTheme === 'VIOLET' ? 'bg-white text-purple-700 shadow-2xs' : 'text-slate-500'}`}
              >
                Glass
              </button>
              <button
                type="button"
                onClick={() => setCarouselTheme('PAPER')}
                className={`px-2 py-0.5 rounded cursor-pointer ${carouselTheme === 'PAPER' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-500'}`}
              >
                Paper
              </button>
              <button
                type="button"
                onClick={() => setCarouselTheme('TERMINAL')}
                className={`px-2 py-0.5 rounded cursor-pointer ${carouselTheme === 'TERMINAL' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500'}`}
              >
                Terminal
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Text posts get scrolled past. 5-slide PDF carousels trigger LinkedIn's "dwell time" algorithm, quadrupling
            saves and shares. Rendered via deterministic Satori SVG engines with your avatar, company logo, and custom brand typography.
          </p>

          {/* Interactive Live Slide Preview Mock */}
          <div className={`p-4 rounded-2xl border transition-all ${
            carouselTheme === 'SLATE'
              ? 'bg-slate-900 text-white border-slate-800'
              : carouselTheme === 'VIOLET'
              ? 'bg-gradient-to-br from-indigo-950 to-purple-900 text-white border-purple-800'
              : carouselTheme === 'PAPER'
              ? 'bg-[#F9F7F1] text-slate-900 border-amber-200'
              : 'bg-black text-emerald-400 font-mono border-emerald-900'
          }`}>
            <div className="flex items-center justify-between text-[10px] opacity-70 pb-2 border-b border-white/10">
              <span className="font-bold">SLIDE 1 OF 5 · HOOK CARD</span>
              <span>1080 × 1350 PORTRAIT</span>
            </div>
            <div className="py-4 space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider opacity-80">
                ARCHITECTURE BREAKDOWN
              </span>
              <h4 className="text-sm font-extrabold leading-snug">
                Why 94% of AI Ghostwriting Tools Output Verifiable Cringe.
              </h4>
              <p className="text-[11px] opacity-80">
                Swipe to see the 3 deterministic filters that guarantee executive credibility →
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] font-mono">
              <span>Arjun Patel · Founder</span>
              <span className="underline">Download Vector PDF</span>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CARD 4: OMNICHANNEL 𝕏 TWITTER SUITE (6 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-6 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm hover:shadow-md transition space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-lg font-bold">
              𝕏
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-300">
                Full Omnichannel
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                𝕏 (Twitter) Root Tweet, Thread & 16:9 Code Terminal Cards
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Never copy-paste between apps. VoiceSpread simultaneously ghostwrites a standalone punchy root tweet
            (&lt;280 weighted characters), an actionable 5-tweet viral thread, and an automated 16:9 developer code card.
          </p>

          {/* Terminal Card Simulation */}
          <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 text-xs font-mono space-y-2 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="text-[11px] text-slate-400 font-semibold ml-2">voicespread-terminal-16x9.png</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">1200 × 675</span>
            </div>
            <div className="text-slate-300 space-y-1 text-[11px]">
              <p><span className="text-purple-400">const</span> pipeline = <span className="text-blue-400">new</span> <span className="text-emerald-400">GhostwriterPipeline</span>();</p>
              <p><span className="text-purple-400">await</span> pipeline.<span className="text-blue-400">ingestVoice</span>(<span className="text-amber-300">&quot;whisper-v3-turbo.wav&quot;</span>);</p>
              <p className="text-slate-500">// Output: 1 LinkedIn Carousel + 1 X Thread + 1 Lead Magnet</p>
            </div>
            <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/80">
              <span>🧵 5-Tweet Thread Attached</span>
              <span className="text-blue-400 font-bold">242 / 280 weighted chars</span>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CARD 5: 1-TAP TELEGRAM MOBILE REVIEW LOOP (6 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-6 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm hover:shadow-md transition space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-lg font-bold">
              📱
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                Zero-Laptop Freedom
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                1-Tap Telegram Mobile Review & Publishing Bot
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Your time is in transit, at the gym, or between client meetings. The VoiceSpread Telegram bot pings you
            with slide 1 preview images, merged PDFs, and inline callback buttons. Approve or reroll in 3 seconds.
          </p>

          {/* Interactive Telegram Mockup */}
          <div className="bg-[#182533] text-white rounded-2xl p-4 border border-[#2B3E51] space-y-3 shadow-md">
            <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
              <span className="font-bold text-sky-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                VoiceSpread Bot
              </span>
              <span className="text-[10px] text-slate-400">10:04 AM</span>
            </div>

            <div className="text-xs space-y-1 text-slate-200">
              <p className="font-bold text-white">⚡ Scheduled Draft Ready for Sign-Off</p>
              <p className="text-slate-300 text-[11px]">
                Topic: <i>&quot;Eliminating the 4-Hour Content Tax with pg-boss&quot;</i>
              </p>
              <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400">
                <span>Critic: ★ 9.1 / 10</span>
                <span>• Non-Controversial</span>
              </div>
            </div>

            {/* Clickable Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTelegramStatus('Company Page Approved! Scheduled for 09:30 AM drop.')}
                className="py-1.5 px-2 bg-[#2B5278] hover:bg-[#346696] rounded-lg text-[11px] font-bold text-center transition cursor-pointer active:scale-95"
              >
                🏢 Publish Company
              </button>
              <button
                type="button"
                onClick={() => setTelegramStatus('Personal Profile Approved! Ready for live drop.')}
                className="py-1.5 px-2 bg-[#2B5278] hover:bg-[#346696] rounded-lg text-[11px] font-bold text-center transition cursor-pointer active:scale-95"
              >
                💼 Publish Personal
              </button>
            </div>

            {telegramStatus && (
              <p className="text-[10px] text-emerald-400 bg-emerald-950/60 p-2 rounded-lg border border-emerald-800 text-center font-mono">
                ✓ {telegramStatus}
              </p>
            )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* CARD 6: BRANDBRAIN RAG & LEVENSHTEIN LEARNING (6 Cols) */}
        {/* ===================================================================== */}
        <div className="md:col-span-12 lg:col-span-6 bg-gradient-to-br from-white to-slate-50/70 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-sm hover:shadow-md transition space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-lg font-bold">
              🧠
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                Self-Improving Memory
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                BrandBrain™ Vector RAG & Levenshtein Learning Loop
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Ingest your company whitepapers, product URLs, and contrarian beliefs. Whenever you make manual edits in the
            Editor Studio, our Levenshtein algorithm automatically infers your stylistic rules and locks them into BrandBrain forever.
          </p>

          {/* Interactive Learning Loop Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">Levenshtein Edit Tracking</span>
              <span className="font-mono text-purple-700 font-bold text-[11px]">{editSimilarity}% Style Match</span>
            </div>

            <input
              type="range"
              min={60}
              max={100}
              value={editSimilarity}
              onChange={(e) => setEditSimilarity(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />

            <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-700 space-y-1">
              <p className="font-bold text-purple-900">Extracted Brand Rule:</p>
              <p className="italic text-slate-600">
                &quot;Never use &apos;game-changing&apos; or &apos;supercharge&apos;. Frame operational lessons around system throughput and latency metrics.&quot;
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Delayed Comment & Depth Score Highlight Banner */}
      <div className="mt-8 bg-slate-950 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial from-blue-600/10 via-transparent to-transparent pointer-events-none" />
        <div className="space-y-1.5 text-center lg:text-left relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-300 bg-blue-950/80 px-2.5 py-0.5 rounded-full border border-blue-800/80">
            <span>📌 Delayed 60s First Comment + The Depth Score</span>
          </div>
          <h4 className="text-lg sm:text-xl font-bold tracking-tight">
            Algorithmic distribution built directly into the database engine.
          </h4>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Outbound links in your post body get punished by LinkedIn. VoiceSpread automatically delays your lead magnet
            link to the first comment 60 seconds after publication, maximizing algorithmic reach while driving high-intent demo traffic.
          </p>
        </div>

        <Link
          href={isLoggedIn ? '/dashboard' : '/login?redirect=/dashboard'}
          className="relative z-10 w-full sm:w-auto text-center px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30 transition cursor-pointer hover:scale-[1.02] flex items-center justify-center"
        >
          Explore All Features in Founder Studio →
        </Link>
      </div>
    </section>
  );
}
