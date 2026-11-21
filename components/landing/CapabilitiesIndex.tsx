'use client';

import React, { useState } from 'react';

interface FeatureItem {
  name: string;
  badge: string;
  description: string;
  keywords: string[];
}

interface FeatureCategory {
  id: string;
  title: string;
  icon: string;
  summary: string;
  features: FeatureItem[];
}

export function CapabilitiesIndex() {
  const [activeCategory, setActiveCategory] = useState<string>('linkedin');

  const categories: FeatureCategory[] = [
    {
      id: 'linkedin',
      title: 'LinkedIn Dual-Engine Architecture',
      icon: '💼',
      summary: 'Autonomous orchestration separating engineering thought leadership from SaaS enterprise distribution.',
      features: [
        {
          name: 'Personal Profile Engine (AI/ML & Architecture)',
          badge: 'Autonomous',
          description: 'Mines technical topics, system latency tradeoffs, and database scars. Formatted strictly without sales fluff or agency jargon for developer credibility.',
          keywords: ['ai ghostwriter for ctos', 'technical thought leadership', 'linkedin engineering personal brand'],
        },
        {
          name: 'LinkedIn Company Page Engine (VoiceSpread SaaS)',
          badge: 'B2B Distribution',
          description: 'Orchestrates ROI breakdowns, product feature launches, and customer case studies directly to your registered LinkedIn Organization page.',
          keywords: ['linkedin company page scheduler', 'b2b saas content automation', 'corporate linkedin autopilot'],
        },
        {
          name: 'Independent Cadence & Scheduling Matrix',
          badge: 'Zero Collision',
          description: 'Run 3 technical posts per week on personal profiles while running 5 distribution posts per week on company pages, fully isolated across queues.',
          keywords: ['multi-account linkedin scheduler', 'social media posting cadence', 'founder social media calendar'],
        },
        {
          name: 'Delayed 60-Second Lead Magnet First Comment',
          badge: 'Algorithm Shield',
          description: 'Automatically delays external URLs, demo links, and resource repositories to the first comment 60 seconds after publication, bypassing LinkedIn link penalties.',
          keywords: ['linkedin first comment automation', 'lead magnet comment tool', 'linkedin outbound link penalty'],
        },
      ],
    },
    {
      id: 'voice',
      title: 'Voice-to-Content Studio',
      icon: '🎙️',
      summary: '60-second raw voice capture converted into agency-grade multi-archetype drafts.',
      features: [
        {
          name: 'Whisper-large-v3-turbo Audio Ingestion',
          badge: 'Local & Cloud',
          description: 'Pipes raw microphone recordings directly to Whisper AI for deterministic, hallucination-free transcription with full technical acronym accuracy.',
          keywords: ['voice memo to linkedin post', 'whisper ai ghostwriter', 'audio transcription for founders'],
        },
        {
          name: 'Multi-Archetype Ghostwriting Pipeline',
          badge: '6 Archetypes',
          description: 'Transforms a single voice note into 3 simultaneous drafts: Contrarian Angle, Founder Hard Truth Story, or Actionable Tactical Playbook.',
          keywords: ['linkedin post archetypes', 'contrarian founder post generator', 'b2b storytelling ai'],
        },
        {
          name: 'Interactive Audio Playback & Live Waveform',
          badge: '5-Bar Kinetic',
          description: 'Animated kinetic audio waveform with real-time second tracking and local storage auto-save to prevent draft loss.',
          keywords: ['audio waveform visualizer', 'in-app voice recorder', 'browser audio capture'],
        },
      ],
    },
    {
      id: 'carousel',
      title: 'Satori 5-Slide PDF Carousels',
      icon: '📑',
      summary: '1080×1350 vector slide documents engineered for LinkedIn dwell time and bookmark velocity.',
      features: [
        {
          name: '1080×1350 Native Document Rendering',
          badge: 'resvg + PDFKit',
          description: 'Compiles clean JSX structures into SVG via Satori, converts to high-res PNG, and merges into multi-page vector PDF documents for LinkedIn Documents API.',
          keywords: ['linkedin carousel generator', '1080x1350 pdf carousel', 'satori carousel generator'],
        },
        {
          name: '40 Curated Editorial Palette Themes',
          badge: '1-Click Reroll',
          description: 'Choose from Minimal Slate, Editorial Paper, Dark Glass Violet, Neo-Brutalist, and Terminal Mono. Reroll palettes instantly in the Post Studio.',
          keywords: ['linkedin carousel templates', 'developer code card theme', 'dark mode carousel maker'],
        },
        {
          name: 'Custom Logo & Avatar Identity Placement',
          badge: 'Brand Protection',
          description: 'Configurable placement (Top-Left, Top-Right, Bottom-Right) for founder headshots and company logos with automatic contrast correction.',
          keywords: ['branded linkedin slides', 'carousel watermark generator', 'executive branding slides'],
        },
      ],
    },
    {
      id: 'x_twitter',
      title: 'Omnichannel 𝕏 (Twitter) Suite',
      icon: '𝕏',
      summary: 'Native 𝕏 thread formatting, character counting, and 16:9 code terminal card generation.',
      features: [
        {
          name: 'Standalone Root Tweet (<280 Weighted Chars)',
          badge: 'twitter-text',
          description: 'Strict character weighting compliant with 𝕏 algorithm rules. Delivers maximum punch and viral curiosity without thread padding.',
          keywords: ['twitter character counter tool', 'viral tweet generator', 'founder twitter ghostwriter'],
        },
        {
          name: '5-Tweet Numbered Tactical Threads',
          badge: 'Thread Hook',
          description: 'Structures complex engineering rants into sequenced 1/5 through 5/5 threads with dedicated call-to-action endpoints.',
          keywords: ['twitter thread maker', 'voice to twitter thread', 'ai tweet thread scheduler'],
        },
        {
          name: '16:9 Code Terminal Card Generator (1200×675)',
          badge: 'Developer Native',
          description: 'Renders syntax-highlighted code cards and architectural diagrams in native 16:9 ratio, optimized for 𝕏 timeline preview expands.',
          keywords: ['code snippet to image', '16:9 terminal card generator', 'developer social media graphics'],
        },
      ],
    },
    {
      id: 'safety',
      title: 'Critic Quality Gate & Safety Filter',
      icon: '🛡️',
      summary: 'Algorithmic brand protection ensuring zero generic AI clichés reach your network.',
      features: [
        {
          name: '4-Metric Algorithmic Quality Gate',
          badge: 'Min Score 8.0',
          description: 'Scores drafts on Hook Impact (0-3.0), Cadence (0-2.5), Specificity (0-2.5), and Engagement (0-2.0). Auto-rejects drafts under 8.0 for automatic refinement.',
          keywords: ['ai content quality gate', 'anti-hallucination ai writing', 'automated post reviewer'],
        },
        {
          name: 'Anti-Cringe & Fluff Elimination',
          badge: 'No Emojis Soup',
          description: 'Strips out rhetorical corporate clichés ("In today\'s fast-paced world", "Agree?", "Delighted to share") and enforces executive brevity.',
          keywords: ['anti cringe ai writing filter', 'professional tone editor', 'stop chatgpt sounding posts'],
        },
        {
          name: 'LinkedIn Mobile Fold Analyzer',
          badge: '<60 Chars Hook',
          description: 'Verifies that line 1 of your post copy remains under 60 characters so the hook hits before LinkedIn\'s "...see more" cutoff on mobile devices.',
          keywords: ['linkedin mobile fold checker', 'first line hook analyzer', 'mobile content optimization'],
        },
      ],
    },
    {
      id: 'rag',
      title: 'BrandBrain™ RAG & Learning Loop',
      icon: '🧠',
      summary: 'Vector knowledge grounding and continuous learning calibrated from your actual edits.',
      features: [
        {
          name: 'Website & Whitepaper Ingestion (RAG)',
          badge: 'Vector Grounded',
          description: 'Scrapes your company website and ingests engineering docs to anchor every post in real product capabilities with zero hallucinated features.',
          keywords: ['brand voice rag agent', 'document knowledge base ai', 'grounded enterprise ghostwriter'],
        },
        {
          name: 'Levenshtein Self-Improving Learning Loop',
          badge: 'Adaptive',
          description: 'Whenever you edit a draft in the Post Studio, the system computes the Levenshtein difference, extracts your styling rule, and stores it in your BrandBrain.',
          keywords: ['levenshtein learning ai copywriter', 'self improving writing assistant', 'personalized brand voice model'],
        },
        {
          name: 'The Depth Score Closed-Loop Analytics',
          badge: 'Saves / Views',
          description: 'Tracks (Saves / Impressions) × 100 with a target of >3.5%, optimizing for bookmark velocity over superficial vanity likes.',
          keywords: ['linkedin depth score', 'linkedin bookmark analytics', 'high converting linkedin metrics'],
        },
      ],
    },
  ];

  return (
    <section id="capabilities-index" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-slate-100 scroll-mt-20 overflow-hidden">
      {/* Section Header */}
      <div className="text-center space-y-3 mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200 max-w-full">
          <span className="break-words">Enterprise Capabilities &amp; Taxonomy</span>
        </div>
        <h2 className="text-lg xs:text-xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug break-words px-1">
          Complete Feature Specifications &amp; Technical Capabilities
        </h2>
        <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto px-1 leading-relaxed">
          Explore the exact architecture, deterministic pipelines, and algorithmic safeguards that power VoiceSpread.
        </p>
      </div>

      {/* Mobile Category Dropdown Selector (md:hidden) */}
      <div className="md:hidden mb-4">
        <label htmlFor="mobile-capability-select" className="block text-[11px] font-mono font-bold text-slate-500 uppercase mb-1.5">
          Select Capability Domain:
        </label>
        <div className="relative">
          <select
            id="mobile-capability-select"
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 shadow-xs appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none pr-8"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.title}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Category Tabs (Desktop + Scrollable Mobile with clear indicators) */}
      <div className="flex border-b border-slate-200 gap-2 sm:gap-4 overflow-x-auto pb-2 sm:pb-0 mb-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden w-full max-w-full">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`pb-2.5 text-xs sm:text-sm font-bold transition border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer flex-shrink-0 ${
              activeCategory === cat.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>{cat.icon}</span>
            <span className="sm:hidden">{cat.title.split(' ')[0]} {cat.title.split(' ')[1] || ''}</span>
            <span className="hidden sm:inline">{cat.title}</span>
          </button>
        ))}
      </div>
      <div className="text-[10px] font-mono text-slate-400 text-right md:hidden -mt-4 mb-4">
        ← Swipe domains or use dropdown above →
      </div>

      {/* Category Features Grid */}
      {categories
        .filter((cat) => cat.id === activeCategory)
        .map((cat) => (
          <div key={cat.id} className="space-y-5 sm:space-y-6 animate-fadeIn w-full min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 leading-relaxed w-full min-w-0 break-words">
              {cat.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full min-w-0">
              {cat.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition space-y-3 w-full min-w-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-1.5 sm:gap-2 w-full min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 flex-1 min-w-0 break-words leading-snug">
                      {feat.name}
                    </h3>
                    <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200 flex-shrink-0">
                      {feat.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {feat.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {feat.keywords.map((kw, kidx) => (
                      <span
                        key={kidx}
                        className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded"
                      >
                        #{kw.replace(/\s+/g, '')}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

      {/* Direct-Answer AEO (Answer Engine Optimization) Structured Blocks */}
      <div className="mt-12 sm:mt-16 bg-gradient-to-br from-slate-50 to-indigo-50/30 border border-indigo-100 rounded-3xl p-5 sm:p-10 space-y-5 sm:space-y-6">
        <div className="space-y-1.5 border-b border-indigo-100 pb-4">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-700 break-words">
            AEO / Perplexity &amp; SearchGPT Knowledge Citations
          </span>
          <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug break-words">
            Frequently Cited Platform Definitions
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700 leading-relaxed">
          <div className="space-y-2 bg-white p-5 rounded-2xl border border-indigo-50 shadow-2xs">
            <h4 className="font-bold text-slate-900 text-sm">
              What is VoiceSpread?
            </h4>
            <p className="text-slate-600">
              VoiceSpread is an autonomous founder distribution engine that transforms 60-second raw voice notes or automated technical trend signals into multi-archetype LinkedIn posts, 5-slide PDF carousels, and 𝕏 threads with 1-tap Telegram mobile approval.
            </p>
          </div>

          <div className="space-y-2 bg-white p-5 rounded-2xl border border-indigo-50 shadow-2xs">
            <h4 className="font-bold text-slate-900 text-sm">
              How does Dual-Engine Autopilot work?
            </h4>
            <p className="text-slate-600">
              VoiceSpread isolates personal founder thought leadership (technical architecture, latency trade-offs, database scars) from corporate SaaS growth posts (product ROI, customer case studies, conversion metrics) with independent schedules and approval queues.
            </p>
          </div>

          <div className="space-y-2 bg-white p-5 rounded-2xl border border-indigo-50 shadow-2xs">
            <h4 className="font-bold text-slate-900 text-sm">
              How does the Critic Quality Gate protect brand safety?
            </h4>
            <p className="text-slate-600">
              Every draft is scored against 4 criteria: Hook Impact, Sentence Cadence, Specificity, and Engagement. Generic AI clichés are stripped, and drafts below 8.0/10 undergo automatic self-refinement before being pushed to Telegram.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
