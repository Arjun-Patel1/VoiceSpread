'use client';

import React, { useState, useRef } from 'react';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export function LivingBentoGrid() {
  // Tile 1: Jelly Waveform state
  const [jellyHeights, setJellyHeights] = useState<number[]>([
    24, 38, 52, 34, 60, 44, 70, 48, 80, 56, 40, 68, 50, 76, 32, 58, 42, 28,
  ]);

  const handleWaveformHover = (hoverIndex: number) => {
    setJellyHeights((prev) =>
      prev.map((h, i) => {
        const dist = Math.abs(i - hoverIndex);
        if (dist === 0) return 92;
        if (dist === 1) return 74;
        if (dist === 2) return 56;
        return Math.max(22, h * 0.95);
      })
    );
  };

  const handleWaveformLeave = () => {
    setJellyHeights([
      24, 38, 52, 34, 60, 44, 70, 48, 80, 56, 40, 68, 50, 76, 32, 58, 42, 28,
    ]);
  };

  // Tile 2: Mobile Fold Diagnostic State
  const [hookLength, setHookLength] = useState(48);
  const sampleHooks = [
    { len: 44, text: 'We spent $0 on ads and closed 1,200 engineers.' },
    { len: 54, text: '90% of microservice migrations are architectural vanity.' },
    { len: 82, text: 'In today’s fast-paced enterprise landscape, optimizing synergy is critical to market success.' },
  ];

  // Tile 3: Brutal Ghostwriter Dial State
  const [dialTone, setDialTone] = useState<'slop' | 'lukewarm' | 'elite'>('elite');

  // Tile 4: Omnichannel Preview Tab
  const [channelTab, setChannelTab] = useState<'linkedin' | 'x'>('linkedin');

  return (
    <section id="playgrounds" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center space-y-3 mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
          <span>Living Product Playgrounds</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Crafted for Founders Who Value Precision Over Fluff
        </h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
          Hover, drag, and interact with the micro-systems that power your autonomous ghostwriter.
        </p>
      </div>

      {/* 4-Tile Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Tile 1: Tactile Jelly Soundwave (7 Cols) */}
        <div className="md:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl hover:shadow-2xl transition-all space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/60">
                Acoustic Intake
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">
                Tactile Voice Memo Waveform
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hover or drag across the audio bars to feel our zero-latency audio engine.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              0.04s Transcription
            </span>
          </div>

          {/* Interactive Jelly Spring Bars */}
          <div
            onMouseLeave={handleWaveformLeave}
            className="h-28 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl p-4 flex items-end justify-between gap-1.5 sm:gap-2 cursor-pointer shadow-inner relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-blue-600/5 pointer-events-none" />
            {jellyHeights.map((h, i) => (
              <div
                key={i}
                onMouseEnter={() => handleWaveformHover(i)}
                style={{
                  height: `${h}%`,
                  transition: 'height 0.14s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`flex-1 rounded-full transition-colors ${
                  h > 70
                    ? 'bg-gradient-to-t from-cyan-400 to-blue-400 shadow-md shadow-cyan-400/50'
                    : 'bg-blue-600/70 hover:bg-blue-400'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 font-mono">
            <span>Telegram Bot: @Vokvelo_bot</span>
            <span className="text-blue-600 font-semibold">Sub-Second Acoustic Engine</span>
          </div>
        </div>

        {/* Tile 2: Mobile Fold Diagnostic Inspector (5 Cols) */}
        <div className="md:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl hover:shadow-2xl transition-all space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/60">
                Hook Science
              </span>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                hookLength <= 60 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {hookLength <= 60 ? '✓ Fold Safe' : '⚠️ Truncated'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-2">
              LinkedIn Mobile Fold Inspector
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hooks over 60 characters get cut off by LinkedIn’s "...see more" button.
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Test Sample Hook Lengths:
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {sampleHooks.map((sh, idx) => (
                <button
                  key={idx}
                  onClick={() => setHookLength(sh.len)}
                  className={`p-2 rounded-xl border text-center transition cursor-pointer font-bold ${
                    hookLength === sh.len
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sh.len} chars
                </button>
              ))}
            </div>
          </div>

          {/* Simulated iPhone Feed Post */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 font-sans">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 p-0.5 flex items-center justify-center shadow-xs">
                <VoiceSpreadLogo iconOnly height={16} />
              </div>
              <span className="font-bold text-slate-900 text-[11px]">Tech Founder • 1st</span>
            </div>
            <p className="text-slate-800 font-semibold leading-snug">
              {sampleHooks.find((s) => s.len === hookLength)?.text || sampleHooks[0].text}
            </p>
            {hookLength > 60 && (
              <span className="text-blue-600 font-bold text-[11px] hover:underline cursor-pointer">
                ...see more
              </span>
            )}
          </div>
        </div>

        {/* Tile 3: Brutal 10+ Year Ghostwriter Dial (6 Cols) */}
        <div className="md:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl hover:shadow-2xl transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60">
              Quality Gate
            </span>
            <span className="text-xs font-mono font-bold text-slate-600 hidden sm:inline">
              Dual-Pass Anti-Slop Rubric (Hook • Cadence • Specificity)
            </span>
            <span className="text-xs font-mono font-bold text-slate-600 sm:hidden">
              Anti-Slop Rubric
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            The Brutal 10+ Year Ghostwriter Dial
          </h3>
          <p className="text-xs text-slate-500">
            Toggle tone modes to see how VoiceSpread eradicates corporate buzzwords.
          </p>

          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] sm:text-xs font-bold text-center">
            <button
              type="button"
              onClick={() => setDialTone('slop')}
              className={`py-1.5 sm:py-2 px-1 rounded-lg transition cursor-pointer ${
                dialTone === 'slop' ? 'bg-red-500 text-white shadow-xs font-extrabold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">Slop (3.2)</span>
              <span className="hidden sm:inline">Corporate Slop (3.2)</span>
            </button>
            <button
              type="button"
              onClick={() => setDialTone('lukewarm')}
              className={`py-1.5 sm:py-2 px-1 rounded-lg transition cursor-pointer ${
                dialTone === 'lukewarm' ? 'bg-amber-500 text-white shadow-xs font-extrabold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">Warm (6.4)</span>
              <span className="hidden sm:inline">Lukewarm (6.4)</span>
            </button>
            <button
              type="button"
              onClick={() => setDialTone('elite')}
              className={`py-1.5 sm:py-2 px-1 rounded-lg transition cursor-pointer ${
                dialTone === 'elite' ? 'bg-blue-600 text-white shadow-xs font-extrabold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">Elite (9.8)</span>
              <span className="hidden sm:inline">Founder Authority (9.8)</span>
            </button>
          </div>

          {/* Result Output Preview */}
          <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 text-xs font-mono leading-relaxed border border-slate-800 space-y-2">
            {dialTone === 'slop' && (
              <p className="text-red-400">
                ❌ "In today's dynamic digital tapestry, it is crucial for teams to delve deep and synergize cross-functional paradigms..."
              </p>
            )}
            {dialTone === 'lukewarm' && (
              <p className="text-amber-300">
                ⚠️ "We built a new software tool to help developers code faster. Here are 3 benefits of using our platform..."
              </p>
            )}
            {dialTone === 'elite' && (
              <p className="text-emerald-400 font-sans">
                ✓ "90% of code reviews are wasted on syntax diffs instead of boundary audits. We wiped 60% of our microservices to ship in 4 minutes."
              </p>
            )}
          </div>
        </div>

        {/* Tile 4: Omnichannel LinkedIn + 𝕏 Dual Distribution (6 Cols) */}
        <div className="md:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl hover:shadow-2xl transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-md border border-cyan-200/60">
              Omnichannel Sync
            </span>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-bold">
              <button
                onClick={() => setChannelTab('linkedin')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  channelTab === 'linkedin' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                in LinkedIn
              </button>
              <button
                onClick={() => setChannelTab('x')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  channelTab === 'x' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                𝕏 Twitter
              </button>
            </div>
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            One 60-Second Voice Take, Dual Formats
          </h3>
          <p className="text-xs text-slate-500">
            VoiceSpread formats 1080x1350 carousels for LinkedIn and 16:9 terminal threads for 𝕏 simultaneously.
          </p>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-4">
            <div className="w-16 h-20 rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center p-2 text-center shadow-md flex-shrink-0">
              <span className="text-base font-extrabold">{channelTab === 'linkedin' ? 'PDF' : '16:9'}</span>
              <span className="text-[9px] font-mono mt-0.5">{channelTab === 'linkedin' ? '1080x1350' : 'Terminal'}</span>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900">
                {channelTab === 'linkedin' ? '5-Slide Executive Vector Deck' : 'Algorithm-Aware 𝕏 Thread'}
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                {channelTab === 'linkedin'
                  ? 'High dwell-time PDF attachment with 1:1 logo watermarking and mobile-optimized slide typography.'
                  : 'Root tweet cliffhanger under 280 weighted characters with high-contrast code snippet card.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

