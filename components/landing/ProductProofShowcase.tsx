'use client';

import React, { useState } from 'react';

export function ProductProofShowcase() {
  const [activeMobileView, setActiveMobileView] = useState<'card' | 'pdf'>('card');
  const [activeTab, setActiveTab] = useState<'both' | 'telegram' | 'dashboard'>('both');
  const [selectedArchetypeDemo, setSelectedArchetypeDemo] = useState<'A' | 'B' | 'C'>('A');

  const ARCHETYPE_DEMOS = {
    A: {
      badge: 'Contrarian Reach · TOF',
      score: '8.7 / 10',
      title: 'Retention is the only metric that matters.',
      body: 'Are you still sacrificing engineering velocity for vanity metrics, or do you have the guts to automate the noise and double down on architectural depth?\n\n• Drafting time: 5h/week → 0.3h/week (94% cut)\n• Friction reduction: 0% → 94%\n\nGrowth law: If you don’t kill the content tax, you’ll drown in drafts.',
    },
    B: {
      badge: 'Founder Vulnerability · TOF',
      score: '8.9 / 10',
      title: 'In 2021, we hired 3 outbound SDRs at $1M ARR.',
      body: 'It almost killed our engineering culture.\n\nEvery day our Slack was flooded with sales scripts that overpromised features we had not built.\n\n• Churn hit 4.2% monthly\n• Engineering morale cratered\n• Inbound referrals dropped to zero\n\nWe fired the entire SDR pod and started writing raw architecture playbooks instead. Inbound ARR tripled in 6 months.',
    },
    C: {
      badge: 'Tactical Authority · MOF',
      score: '9.1 / 10',
      title: 'Why we ripped out Kafka at 12,000 req/sec.',
      body: 'When you are a 6-person engineering team, running a distributed ZooKeeper + Kafka cluster is an existential tax on your roadmap.\n\nHere is how we replaced Kafka with standard Postgres SKIP LOCKED:\n\n• p99 query latency fell by 64%\n• Cloud infrastructure bill dropped from $4,200 to $310/mo\n• Zero distributed partition rebalancing downtime\n\nBoring architecture wins.',
    },
  };

  return (
    <section id="product-showcase" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-slate-100 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[700px] h-[350px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3 sm:space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider bg-blue-500/10 text-blue-700 border border-blue-500/20 max-w-full">
          <span className="truncate">📸 Zero Fake Mockups • Real Product Experience</span>
        </div>
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          How You Actually Use VoiceSpread Every Single Week.
        </h2>
        <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto px-1 sm:px-0">
          You don’t sit in front of a laptop writing prompts. You talk for 60 seconds into Telegram on your commute, preview the 5-slide PDF on your phone, and tap Approve.
        </p>

        {/* Mobile/Desktop View Switcher */}
        <div className="flex md:hidden items-center justify-center gap-2 pt-2 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('telegram')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition cursor-pointer text-center ${
              activeTab === 'telegram'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📱 Mobile Telegram Loop
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition cursor-pointer text-center ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            💻 Founder Web Studio
          </button>
        </div>
      </div>

      {/* Grid: Left = Telegram Mobile Frame, Right = Founder Studio Chrome */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* ================================================================= */}
        {/* LEFT CARD: Real Telegram Mobile Edge Client (Cols 1-5)             */}
        {/* ================================================================= */}
        <div
          className={`lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-800 shadow-2xl text-white space-y-5 sm:space-y-6 ${
            activeTab === 'dashboard' ? 'hidden md:block' : 'block'
          }`}
        >
          {/* Top Pill & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                The 60-Second Commute Loop
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
              Telegram Bot
            </span>
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              1-Tap Sign-Off From Your Phone
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
              Record a spoken rant while walking to coffee. Within 60 seconds, your Telegram bot sends the synthesized draft, Critic score, and attached 5-slide PDF carousel.
            </p>
          </div>

          {/* Screenshot Toggle Switch (Approval Card vs PDF Deck) */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
            <button
              type="button"
              onClick={() => setActiveMobileView('card')}
              className={`flex-1 py-1.5 px-3 rounded-lg font-bold text-center transition cursor-pointer ${
                activeMobileView === 'card'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚡ 1-Tap Action Card
            </button>
            <button
              type="button"
              onClick={() => setActiveMobileView('pdf')}
              className={`flex-1 py-1.5 px-3 rounded-lg font-bold text-center transition cursor-pointer ${
                activeMobileView === 'pdf'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📄 5-Slide PDF &amp; Score
            </button>
          </div>

          {/* Phone Bezel Frame with Real Telegram Screenshot */}
          <div className="relative mx-auto w-full max-w-[285px] xs:max-w-[320px] sm:max-w-[360px] rounded-[2rem] sm:rounded-[2.5rem] p-2.5 sm:p-3 bg-gradient-to-b from-slate-700 to-slate-900 border-2 border-slate-600/80 shadow-2xl">
            {/* Dynamic Island / Speaker notch */}
            <div className="w-20 sm:w-24 h-3.5 sm:h-4 bg-slate-950 rounded-full mx-auto mb-2 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
            </div>

            {/* Inner Screen (Strict aspect ratio matching native 597x818 resolution) */}
            <div className="rounded-[1.4rem] sm:rounded-[1.8rem] overflow-hidden bg-black border border-slate-800 aspect-[597/818] relative group">
              <img
                src={
                  activeMobileView === 'card'
                    ? '/screenshots/telegram-approval-card.jpg'
                    : '/screenshots/telegram-pdf-carousel.jpg'
                }
                alt={
                  activeMobileView === 'card'
                    ? 'VoiceSpread Telegram 1-Tap Action Card'
                    : 'VoiceSpread Telegram 5-Slide PDF Carousel and Quality Score'
                }
                className="w-full h-full object-contain object-top transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>

            {/* Sub-caption below phone frame */}
            <div className="pt-2 px-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>{activeMobileView === 'card' ? '⚡ 1-Tap Inline Keyboard' : '📄 5-Slide PDF + Score'}</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                Live Telegram Bot
              </span>
            </div>
          </div>

          {/* Interactive Archetype Simulator Bar */}
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Interactive Tap: Switch Angle</span>
              <span className="text-blue-400 font-bold">1-Tap Live Preview</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {(['A', 'B', 'C'] as const).map((arch) => (
                <button
                  key={arch}
                  type="button"
                  onClick={() => setSelectedArchetypeDemo(arch)}
                  className={`py-1.5 px-2 rounded-lg font-bold text-center transition cursor-pointer text-[11px] ${
                    selectedArchetypeDemo === arch
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {arch === 'A' ? 'A: Contrarian' : arch === 'B' ? 'B: Story' : 'C: Playbook'}
                </button>
              ))}
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-blue-400 font-bold">{ARCHETYPE_DEMOS[selectedArchetypeDemo].badge}</span>
                <span className="text-amber-400 font-bold">★ {ARCHETYPE_DEMOS[selectedArchetypeDemo].score}</span>
              </div>
              <p className="text-[11px] font-bold text-white line-clamp-1">
                {ARCHETYPE_DEMOS[selectedArchetypeDemo].title}
              </p>
              <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed font-sans">
                {ARCHETYPE_DEMOS[selectedArchetypeDemo].body.split('\n')[0]}
              </p>
            </div>
          </div>

          {/* Telegram Feature Bullets */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <span className="text-blue-400 font-bold text-sm">✓</span>
              <span><b>100% Mobile Loop:</b> Switch archetypes (Contrarian, Story, Playbook) with one thumb tap.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="text-blue-400 font-bold text-sm">✓</span>
              <span><b>Vector PDF Carousels on Mobile:</b> Download and inspect the full 5-slide PDF directly inside Telegram.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="text-blue-400 font-bold text-sm">✓</span>
              <span><b>Critic Quality Gate:</b> Real-time score (e.g. ★ 8.7/10) with exact reasoning on why the post cuts through feed noise.</span>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT CARD: Real Founder Studio Dashboard (Cols 6-12)             */}
        {/* ================================================================= */}
        <div
          className={`lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-xl space-y-6 ${
            activeTab === 'telegram' ? 'hidden md:block' : 'block'
          }`}
        >
          {/* Top Pill & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
                The Executive Control Plane
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              Web Studio
            </span>
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Deep Editorial Studio &amp; Funnel Balancer
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              When you want to tweak slide copy, review queue items, or balance your 40-40-20 funnel mix, the desktop studio gives you complete executive power.
            </p>
          </div>

          {/* Desktop Browser Window Frame with Real Dashboard Screenshot */}
          <div className="rounded-2xl overflow-hidden border border-slate-300 bg-slate-950 shadow-2xl">
            {/* macOS Chrome Header */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              </div>
              <div className="text-[11px] font-mono text-slate-400 bg-slate-950/80 px-3 py-1 rounded-md border border-slate-800 flex items-center gap-1.5">
                <span className="text-emerald-400">🔒</span>
                <span>https://voicespread.com/dashboard</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">v2.4 LIVE</div>
            </div>

            {/* Dashboard Screenshot */}
            <div className="relative group overflow-hidden bg-slate-900">
              <img
                src="/screenshots/dashboard-preview.png"
                alt="VoiceSpread Founder Dashboard Review Queue and In-App Studio"
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.01]"
              />
              <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs text-white">
                <span className="font-bold flex items-center gap-1.5 text-[11px] sm:text-xs">
                  <span className="text-blue-400">●</span> 40-40-20 Funnel Balancer Active: [📢 TOF] &bull; [🧠 MOF] &bull; [💰 BOF]
                </span>
                <span className="text-slate-400 text-[10px] sm:text-[11px] font-mono">Review Queue &amp; Quick Post Studio</span>
              </div>
            </div>
          </div>

          {/* Dashboard Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span>🧠</span>
                <span>BrandBrain Context Grounding</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Posts are deeply grounded in your crawled website, uploaded RAG specs, and past migration scars—never blindly generated.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span>⚖️</span>
                <span>40-40-20 Funnel Balancer</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Maintains 40% Reach (TOF), 40% Authority Carousels (MOF), and 20% Pipeline (BOF). Blocks consecutive sales pitches.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span>🔍</span>
                <span>Brutal Review Agent (&ge; 8.0)</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Every draft is audited for hook cliffhangers, signal density, and mobile fold formatting before landing in your queue.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span>🛡️</span>
                <span>Official Partner OAuth</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Publishes strictly via official LinkedIn and 𝕏 developer APIs. Zero scraping, zero risk of shadowbans or account suspension.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
