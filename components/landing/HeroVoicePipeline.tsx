'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

interface TopicScenario {
  id: string;
  pill: string;
  audioTime: string;
  rawSpokenText: string[];
  cleanHookLine1: string;
  cleanHookLine2: string;
  bullet1: string;
  bullet2: string;
  bullet3: string;
  carouselTitle: string;
  carouselSubtitle: string;
  carouselSlide2Title: string;
  carouselSlide2Body: string;
  criticScore: string;
}

const TOPICS: TopicScenario[] = [
  {
    id: 'ads',
    pill: '🎙️ $0 Paid Ads Growth',
    audioTime: '0:34',
    rawSpokenText: [
      'So like, basically, we spent literally zero dollars on sponsored LinkedIn ads last quarter...',
      'And honestly, we still managed to acquire over 1,200 enterprise engineers directly to our platform.',
      'Because engineers never click sponsored ads. They just want CLI tools that solve terminal bugs at 2 AM.',
    ],
    cleanHookLine1: 'We spent $0 on paid ads and acquired 1,200 engineers.',
    cleanHookLine2: 'Here is the brutal truth about developer marketing:',
    bullet1: 'Engineers ignore corporate LinkedIn ads and search GitHub for CLI error decoders',
    bullet2: 'Built a single-purpose terminal utility in 48 hours that ranked organically',
    bullet3: 'Converted 1,200 weekly engineering visits directly into paying accounts',
    carouselTitle: 'THE DEVELOPER MARKETING TRAP',
    carouselSubtitle: 'Why sponsored posts burn runway while developer micro-tools build enterprise pipelines.',
    carouselSlide2Title: 'THE TRAP: SPONSORED ADS',
    carouselSlide2Body: 'Senior engineering buyers do not read sponsored feeds. They solve production bottlenecks.',
    criticScore: '9.8',
  },
  {
    id: 'microservices',
    pill: '⚡ The Microservices Trap',
    audioTime: '0:42',
    rawSpokenText: [
      'Look, 90% of early-stage startups doing microservice rewrites are doing it purely for architectural ego...',
      'If your engineering team cannot ship a standard monolithic Postgres schema in 4 minutes,',
      'Splitting your database into 12 separate Kubernetes pods will only accelerate your startup death.',
    ],
    cleanHookLine1: '90% of microservice rewrites are pure architectural vanity.',
    cleanHookLine2: 'If you cannot deploy a monolith in 4 minutes, stop splitting schemas:',
    bullet1: 'Replaced 3 brittle microservices with a single robust Postgres instance',
    bullet2: 'Dropped staging deployment latency from 450ms down to 42ms',
    bullet3: 'Eliminated 80 hours per month of redundant DevOps fire-fighting',
    carouselTitle: 'ARCHITECTURAL DRAG',
    carouselSubtitle: 'How premature distributed systems destroy startup deployment velocity before product-market fit.',
    carouselSlide2Title: 'THE TRAP: PREMATURE SPLITTING',
    carouselSlide2Body: 'Complexity does not equal startup value. Simplicity scales further than premature abstraction.',
    criticScore: '9.7',
  },
  {
    id: 'enterprise',
    pill: '🔥 Enterprise Procurement Truth',
    audioTime: '0:38',
    rawSpokenText: [
      'We spent six whole months pitching enterprise VPs and closed zero deals while burning cash...',
      'Committees kept debating 40-page security forms forever, so we scrapped the annual tier,',
      'Unbundled into a $19 Chrome extension, and end-users expensed it on corporate cards in 10 seconds.',
    ],
    cleanHookLine1: 'We pitched enterprise VPs for 6 months and closed zero deals.',
    cleanHookLine2: 'Here is what happened when we stopped knocking on the front door:',
    bullet1: 'Enterprise procurement committees debate annual contracts for 180 days',
    bullet2: 'Unbundled core utility into a $19/user self-serve extension on corporate credit cards',
    bullet3: 'Landed 34 internal teams across 8 Fortune 500 logos in 40 days flat',
    carouselTitle: 'THE SIDE-WINDOW STRATEGY',
    carouselSubtitle: 'Do not fight the enterprise procurement front door. Let end-users sneak your tool in.',
    carouselSlide2Title: 'THE TRAP: TOP-DOWN PROCUREMENT',
    carouselSlide2Body: 'Committees debate security questionnaires. Individual practitioners buy immediate relief.',
    criticScore: '9.6',
  },
];

export function HeroVoicePipeline() {
  const [selectedTopic, setSelectedTopic] = useState<TopicScenario>(TOPICS[0]);
  const [activeStep, setActiveStep] = useState<number>(0); // 0: Audio, 1: Ghostwriter, 2: Carousel, 3: Publish
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [typedSubtitles, setTypedSubtitles] = useState<string>('');
  const [carouselSlide, setCarouselSlide] = useState<number>(1);
  const [impressions, setImpressions] = useState<number>(1420);

  // Automated 12-second live progression engine
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 3200);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle step-specific micro-animations
  useEffect(() => {
    if (activeStep === 0) {
      // Step 0: Streaming spoken subtitles
      setTypedSubtitles('');
      const fullText = selectedTopic.rawSpokenText.join(' ');
      let currentIdx = 0;
      const typer = setInterval(() => {
        if (currentIdx <= fullText.length) {
          setTypedSubtitles(fullText.slice(0, currentIdx));
          currentIdx += 4;
        } else {
          clearInterval(typer);
        }
      }, 40);
      return () => clearInterval(typer);
    } else if (activeStep === 2) {
      // Step 2: Slide animation sequence (slide 1 -> slide 2)
      setCarouselSlide(1);
      const timer = setTimeout(() => {
        setCarouselSlide(2);
      }, 1500);
      return () => clearTimeout(timer);
    } else if (activeStep === 3) {
      // Step 3: Increment impressions counter
      setImpressions((prev) => prev + Math.floor(Math.random() * 45) + 15);
    }
  }, [activeStep, selectedTopic]);

  const handleSelectTopic = (t: TopicScenario) => {
    setSelectedTopic(t);
    setActiveStep(0);
    setCarouselSlide(1);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-16">
      {/* 1. Header & Live Workflow Stepper (Clay.com Style) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
        {/* Top Control Bar */}
        <div className="bg-slate-50/80 border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Live Engine Simulator
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-medium text-slate-500">
              Watch VoiceSpread convert raw speech into published thought leadership
            </span>
          </div>

          {/* Interactive Topic Switchers */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Sample Voice Takes:
            </span>
            {TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => handleSelectTopic(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedTopic.id === t.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.pill}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Visual Progress Timeline (Steps 1 to 4) */}
        <div className="grid grid-cols-4 border-b border-slate-100 text-xs font-bold divide-x divide-slate-100">
          {[
            { step: 0, num: '1', title: 'Telegram Voice Intake', subtitle: 'Raw speech & transcription', shortTitle: 'Voice' },
            { step: 1, num: '2', title: 'Ghostwriter AI', subtitle: 'Slop stripped • 1-3-1 Hook', shortTitle: 'Ghostwriter' },
            { step: 2, num: '3', title: '1080x1350 PDF Carousel', subtitle: '5-Slide vector deck', shortTitle: 'Carousel' },
            { step: 3, num: '4', title: '1-Tap Live Publish', subtitle: 'LinkedIn & 𝕏 distribution', shortTitle: 'Publish' },
          ].map((s) => {
            const isActive = activeStep === s.step;
            const isCompleted = activeStep > s.step;
            return (
              <button
                key={s.step}
                onClick={() => {
                  setActiveStep(s.step);
                  setIsPlaying(false);
                }}
                className={`p-2 sm:p-4 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-50/60 border-b-2 border-b-blue-600 text-blue-900'
                    : isCompleted
                    ? 'bg-slate-50/40 text-slate-700 hover:bg-slate-50'
                    : 'bg-white text-slate-400 hover:text-slate-600'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <span
                    className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-bold flex-shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCompleted ? '✓' : s.num}
                  </span>
                  <span className="truncate font-extrabold text-[11px] sm:text-xs">
                    <span className="sm:hidden">{s.shortTitle}</span>
                    <span className="hidden sm:inline">{s.title}</span>
                  </span>
                </div>
                <div className="hidden sm:block text-[11px] text-slate-500 font-normal mt-0.5 pl-7">
                  {s.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3. The Live Motion Canvas */}
        <div className="p-6 sm:p-10 bg-gradient-to-b from-white via-slate-50/40 to-white min-h-[440px] flex flex-col justify-center">
          {/* STEP 0: Spoken Audio Intake in Action */}
          {activeStep === 0 && (
            <div className="max-w-2xl mx-auto w-full space-y-6 animate-fade-in">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-md shadow-blue-500/20">
                      🎙️
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Telegram Voice Memo</div>
                      <div className="text-[11px] text-slate-500">Recorded while walking to office</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/80">
                    {selectedTopic.audioTime} • Active Audio
                  </span>
                </div>

                {/* Animated Bouncing Audio Waveform */}
                <div className="h-14 bg-slate-900 rounded-xl p-3 flex items-end justify-between gap-1 shadow-inner overflow-hidden">
                  {[24, 48, 62, 35, 78, 92, 54, 88, 70, 42, 85, 95, 60, 45, 80, 68, 52, 90, 75, 40, 65, 82, 50, 70, 44, 30].map(
                    (h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${Math.max(15, h)}%`,
                          animation: `pulse 0.8s ease-in-out infinite alternate ${i * 40}ms`,
                        }}
                        className="flex-1 rounded-full bg-gradient-to-t from-blue-500 to-cyan-400"
                      />
                    )
                  )}
                </div>

                {/* Live Transcribed Subtitles with Blinking Cursor */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-sans text-slate-700 leading-relaxed min-h-[72px]">
                  <span className="font-semibold text-slate-900">Live Whisper Transcription: </span>
                  <span>"{typedSubtitles}"</span>
                  <span className="inline-block w-1.5 h-3.5 bg-blue-600 ml-1 animate-pulse align-middle" />
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                <span>Streaming audio directly into VoiceSpread Ghostwriter Engine...</span>
              </div>
            </div>
          )}

          {/* STEP 1: Ghostwriter Live Synthesis (Slop Stripped & 1-3-1 Cadence) */}
          {activeStep === 1 && (
            <div className="max-w-3xl mx-auto w-full space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left: Raw Rambling Spoken Note with Red Highlights */}
                <div className="bg-red-50/50 rounded-2xl p-5 border border-red-200/80 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-red-700">
                    <span className="flex items-center gap-1.5">
                      <span>❌</span> Raw Spoken Rant
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-100">
                      Rambling &amp; Unstructured
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    <span className="line-through text-red-500/80 bg-red-100/50 px-1 rounded">So like, basically,</span>{' '}
                    we spent literally zero dollars on sponsored LinkedIn ads last quarter...{' '}
                    <span className="line-through text-red-500/80 bg-red-100/50 px-1 rounded">and honestly,</span> we still
                    managed to acquire 1,200 engineers because engineers never click ads...
                  </p>
                  <div className="pt-2 border-t border-red-200/60 text-[11px] text-red-600 font-semibold flex items-center gap-1">
                    <span>⚠️</span> 3 filler phrases removed • Hook buried below fold
                  </div>
                </div>

                {/* Right: The High-Status Synthesized Executive Post */}
                <div className="bg-white rounded-2xl p-5 border border-blue-200 shadow-md space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-700">
                    <span className="flex items-center gap-1.5">
                      <span>⚡</span> Synthesized Post Copy
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      1-3-1 Cadence
                    </span>
                  </div>
                  <div className="text-xs font-sans text-slate-900 space-y-2">
                    <p className="font-extrabold text-blue-900 border-l-2 border-blue-600 pl-2">
                      {selectedTopic.cleanHookLine1}
                    </p>
                    <p className="text-slate-600 font-medium pl-2">
                      {selectedTopic.cleanHookLine2}
                    </p>
                    <ul className="space-y-1 text-slate-600 text-[11px] pt-1">
                      <li className="flex items-center gap-1.5">
                        <span className="text-blue-600 font-bold">•</span> {selectedTopic.bullet1}
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="text-blue-600 font-bold">•</span> {selectedTopic.bullet2}
                      </li>
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      ✓ Mobile Fold Safe (&lt;55 chars)
                    </span>
                    <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      ★ {selectedTopic.criticScore} Score
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: The 5-Slide 1080x1350 Carousel Deck Assembly */}
          {activeStep === 2 && (
            <div className="max-w-xl mx-auto w-full space-y-4 animate-fade-in">
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <span>🎨</span> Satori Vector Engine (1080x1350 PDF Deck)
                </span>
                <span className="font-mono text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Slide {carouselSlide} of 5
                </span>
              </div>

              {/* The Rendered Carousel Slide Face */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 space-y-4 transition-all duration-300">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <VoiceSpreadLogo iconOnly height={24} />
                    <span className="font-extrabold text-xs text-white">VoiceSpread</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 bg-blue-950 border border-blue-800 px-2 py-0.5 rounded">
                    {carouselSlide === 1 ? 'SLIDE 1: HOOK COVER' : 'SLIDE 2: THE TRAP'}
                  </span>
                </div>

                <div className="py-4 space-y-2">
                  <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug tracking-tight">
                    {carouselSlide === 1 ? selectedTopic.carouselTitle : selectedTopic.carouselSlide2Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                    {carouselSlide === 1 ? selectedTopic.carouselSubtitle : selectedTopic.carouselSlide2Body}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={`h-1.5 rounded-full transition-all ${
                          carouselSlide === s ? 'w-6 bg-blue-500' : 'w-2 bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    High-Dwell Time Save Magnet 📌
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: 1-Tap Approval & Live LinkedIn Publish */}
          {activeStep === 3 && (
            <div className="max-w-2xl mx-auto w-full space-y-6 animate-fade-in">
              {/* Telegram Notification Approval Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                      ✈️
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Telegram Bot Notification</div>
                      <div className="text-[10px] text-slate-500">@Vokvelo_bot • Just now</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Ready for Approval
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <div className="font-bold text-slate-900">{selectedTopic.cleanHookLine1}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{selectedTopic.cleanHookLine2}</div>
                </div>

                {/* 1-Tap Approval Simulated Action */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20">
                    <span>✓ 1-Tap Approved on Telegram</span>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">
                    Published Live
                  </div>
                </div>
              </div>

              {/* Published Live LinkedIn Status */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🚀</span>
                  <div>
                    <div className="text-xs font-bold text-emerald-950">Published to LinkedIn &amp; 𝕏 Feed</div>
                    <div className="text-[11px] text-emerald-700">Official LinkedIn REST API v2 • 0 corporate slop</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono font-extrabold text-emerald-900">
                    👁️ {impressions.toLocaleString()}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-600 uppercase">Live Impressions</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Bottom Controls & Action Bar */}
        <div className="bg-slate-50/80 border-t border-slate-100 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <span>{isPlaying ? '⏸ Pause Loop' : '▶ Play Loop'}</span>
            </button>
            <span className="text-slate-400 hidden sm:inline">•</span>
            <span className="text-slate-500 text-[11px] sm:text-xs">
              Autonomous 4-step pipeline
            </span>
          </div>

          <Link
            href="/signup?tier=pro"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] text-center"
          >
            <span>Try With Your Voice</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
