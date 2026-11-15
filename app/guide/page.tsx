import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

const guideBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://voicespread-app.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(guideBaseUrl),
  title: 'VoiceSpread User Guide & Troubleshooting Hub (2026) — Complete Manual',
  description:
    'Comprehensive step-by-step user manual, dashboard guide, Telegram bot setup, input limits, and troubleshooting answers for VoiceSpread founders and AI search agents.',
  alternates: {
    canonical: `${guideBaseUrl}/guide`,
  },
  keywords: [
    'VoiceSpread user guide',
    'how to use VoiceSpread',
    'VoiceSpread documentation',
    'VoiceSpread dashboard troubleshooting',
    'VoiceSpread telegram bot setup',
    'VoiceSpread input limits',
    'voice note to linkedin carousel guide',
    'anti-slop score fix VoiceSpread',
  ],
  openGraph: {
    title: 'VoiceSpread User Guide & Troubleshooting Manual',
    description:
      'Step-by-step documentation, dashboard walkthroughs, Telegram bot commands, and troubleshooting for VoiceSpread.',
    url: `${guideBaseUrl}/guide`,
    siteName: 'VoiceSpread',
    images: [{ url: '/logo.png', width: 1200, height: 630, alt: 'VoiceSpread User Guide' }],
    type: 'article',
  },
};

const guideJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    'headline': 'VoiceSpread Complete User Guide & Knowledge Base',
    'description':
      'Comprehensive documentation for VoiceSpread autonomous voice-to-LinkedIn and 𝕏 ghostwriting pipeline.',
    'url': `${guideBaseUrl}/guide`,
    'inLanguage': 'en-US',
    'author': {
      '@type': 'Organization',
      'name': 'VoiceSpread',
      'url': guideBaseUrl,
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'VoiceSpread',
      'logo': {
        '@type': 'ImageObject',
        'url': `${guideBaseUrl}/logo.png`,
      },
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I link the VoiceSpread Telegram Bot?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Open Telegram, search for @VoiceSpread_bot (or scan the QR code in your dashboard), send /start, and paste your one-time authentication token from your VoiceSpread account settings.',
        },
      },
      {
        '@type': 'Question',
        'name': 'What are the input limits for voice notes and text takes?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Voice recordings are capped at exactly 3 minutes (180 seconds or 5MB audio size) to maintain punchy, high-retention content. Text inputs are limited to 100 words (~4-5 sentences / 700 characters) for typed takes, and 450 words for voice memo transcripts.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Why did my post receive a Critic Score below 8.0?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'VoiceSpread enforces a strict dual-pass anti-slop critic. If your note contains generic platitudes or triggers our 140+ corporate buzzword filter (e.g. "delve", "testament", "unleash"), it is flagged. Speak with concrete numbers, trade-offs, or personal architectural decisions to score 8.0 or above.',
        },
      },
      {
        '@type': 'Question',
        'name': 'How do I publish or download the 1080x1350 PDF carousels?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':
            'Every generated post displays a vector PDF preview. Click "Download PDF" in the Web Studio or tap "Publish to LinkedIn" to broadcast directly via official OAuth 2.0.',
        },
      },
    ],
  },
];

export default function UserGuidePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd) }}
      />

      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <VoiceSpreadLogo iconOnly height={30} className="group-hover:scale-105 transition" />
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              User Guide & Docs
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition hidden sm:inline"
            >
              ← Back to Home
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
            >
              Open Web Studio
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold font-mono uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            <span>📖 Official Knowledge Base & Troubleshooting</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            VoiceSpread User Guide & Feature Manual
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Everything founders, technical operators, and AI assistance agents need to know to master voice-to-carousel workflows, dashboard controls, and system bounds.
          </p>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Quick Nav Anchor Bar */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
          <span className="text-slate-400 font-mono uppercase text-[11px] py-1">Quick Jump:</span>
          <a href="#quick-start" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">01. Quick Start</a>
          <a href="#telegram-setup" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">02. Telegram Bot</a>
          <a href="#input-limits" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">03. Input Bounds</a>
          <a href="#dashboard-studio" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">04. Dashboard Studio</a>
          <a href="#anti-slop" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">05. Anti-Slop Critic</a>
          <a href="#troubleshooting" className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition">06. Troubleshooting FAQ</a>
        </div>

        {/* Section 1: Quick Start */}
        <section id="quick-start" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">1</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">01. Quick-Start Onboarding (Under 60 Seconds)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-blue-700 uppercase font-mono">Step 1 • Profile Setup</div>
              <h3 className="font-bold text-slate-900 text-sm">Enter Company URL</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your company domain. BrandBrain automatically scans your positioning, target personas, and core technical value proposition.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-blue-700 uppercase font-mono">Step 2 • Telegram Pairing</div>
              <h3 className="font-bold text-slate-900 text-sm">Link @VoiceSpread_bot</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scan the QR code or tap the direct Telegram link in your onboarding screen to bind your phone to your VoiceSpread account.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-blue-700 uppercase font-mono">Step 3 • First Spoken Take</div>
              <h3 className="font-bold text-slate-900 text-sm">Send 60s Voice Memo</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Speak an architectural opinion or customer insight while walking. Under 15 seconds later, review your crisp 1080×1350 vector PDF.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Telegram Setup */}
        <section id="telegram-setup" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">2</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">02. Telegram Bot Architecture & Commands</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The official bot handle is <strong className="text-slate-900">@VoiceSpread_bot</strong>. It acts as your 24/7 executive ghostwriting intake and review terminal.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-mono uppercase text-[11px]">
                  <th className="py-2.5 pr-4 font-semibold">Command / Action</th>
                  <th className="py-2.5 px-4 font-semibold">Payload Type</th>
                  <th className="py-2.5 px-4 font-semibold">Engine Response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 pr-4 font-mono font-bold text-blue-700">/start &lt;token&gt;</td>
                  <td className="py-3 px-4">Deep-link token</td>
                  <td className="py-3 px-4">Pairs your Telegram Chat ID with your VoiceSpread organization.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono font-bold text-slate-900">Voice Note / Audio</td>
                  <td className="py-3 px-4">OGG, MP3, M4A (&le;3 min)</td>
                  <td className="py-3 px-4">Transcribes voice, applies anti-slop gate, renders 1080×1350 PDF carousel + 𝕏 thread.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono font-bold text-slate-900">Text Message</td>
                  <td className="py-3 px-4">Plain text (&le;100 words)</td>
                  <td className="py-3 px-4">Transforms raw bullet notes into structured carousel hooks and slide copies.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono font-bold text-slate-900">Approve Button</td>
                  <td className="py-3 px-4">Inline Callback</td>
                  <td className="py-3 px-4">Dispatches post immediately via official LinkedIn and 𝕏 OAuth APIs.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono font-bold text-slate-900">Cycle Archetype</td>
                  <td className="py-3 px-4">Inline Callback</td>
                  <td className="py-3 px-4">Rerolls between Contrarian, Vulnerable Story, and Tactical Playbook archetypes.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Input Bounds */}
        <section id="input-limits" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">3</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">03. Deterministic Input Limits & System Bounds</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-900 font-mono">🎙️ Spoken Voice Input Limit</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-600 text-white font-mono">Max 3 Minutes</span>
              </div>
              <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                <li><strong>Max Duration:</strong> 180 seconds (3:00 minutes).</li>
                <li><strong>Max File Size:</strong> 5 MB per audio take.</li>
                <li><strong>Browser Safeguard:</strong> The Web Studio microphone auto-stops and finalizes intake at 180s.</li>
                <li><strong>Why it exists:</strong> LinkedIn mobile viewports reward concise, focused 5-to-7 slide decks. Audio longer than 3 minutes results in diluted, unfocused carousels.</li>
              </ul>
            </div>
            <div className="p-5 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 font-mono">✍️ Text Take Word Limit</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white font-mono">Max 100 Words</span>
              </div>
              <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                <li><strong>Max Word Count:</strong> 100 words (~4–5 punchy sentences or 700 characters).</li>
                <li><strong>Live Badge:</strong> Real-time word counter badge turns red and disables submission if exceeded.</li>
                <li><strong>Voice Transcript Headroom:</strong> Transcribed voice memos allow up to 450 words of spoken reasoning.</li>
                <li><strong>Why it exists:</strong> Prevents prompt stuffing and guarantees the writer model outputs authentic founder-level density rather than generic essays.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 4: Dashboard Studio */}
        <section id="dashboard-studio" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">4</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">04. Web Studio & Carousel Editor Controls</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h3 className="font-bold text-slate-900 text-sm">Archetype Selector</h3>
              <p className="text-slate-600 leading-relaxed">
                Toggle between <strong>Contrarian Take</strong> (polarizing industry perspective), <strong>Vulnerable Story</strong> (post-mortem / building scar), and <strong>Tactical Playbook</strong> (step-by-step technical framework).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h3 className="font-bold text-slate-900 text-sm">Deterministic Vector Satori Renderer</h3>
              <p className="text-slate-600 leading-relaxed">
                Computes exact character bounding boxes at 1080×1350 resolution (4:5 aspect ratio). Outputs true vector PDF decks with zero raster blur or text truncation.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h3 className="font-bold text-slate-900 text-sm">Omnichannel 𝕏 Terminal Thread Sync</h3>
              <p className="text-slate-600 leading-relaxed">
                Every carousel automatically formats an accompanying 𝕏 thread with code-block cards and character counting tailored to X’s 280-character limit.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h3 className="font-bold text-slate-900 text-sm">Official OAuth Publishing</h3>
              <p className="text-slate-600 leading-relaxed">
                Dispatches posts through official LinkedIn REST API v2 and 𝕏 API v2. Zero browser extension scraping, zero session cookie risk.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Anti-Slop Critic */}
        <section id="anti-slop" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">5</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">05. The Dual-Pass Anti-Slop Quality Gate</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every draft is audited by an independent critic model before reaching your review card. The critic awards scores from 0.0 to 10.0 across 4 dimensions:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-black text-slate-900">Hook</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Pattern Interrupt &ge; 8.0</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-black text-slate-900">Cadence</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Spoken Rhythm &ge; 8.0</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-black text-slate-900">Specificity</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Concrete Metrics &ge; 8.0</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-black text-slate-900">Zero Slop</div>
              <div className="text-[11px] text-slate-500 mt-0.5">140+ Banned Cliches</div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Banned Lexicon:</strong> Phrases like <em>&ldquo;in today&apos;s fast-paced world&rdquo;</em>, <em>&ldquo;delve&rdquo;</em>, <em>&ldquo;testament&rdquo;</em>, <em>&ldquo;unleash&rdquo;</em>, or <em>&ldquo;game-changer&rdquo;</em> automatically fail the audit and trigger an autonomous rewrite loop.
          </div>
        </section>

        {/* Section 6: Troubleshooting FAQ */}
        <section id="troubleshooting" className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs flex items-center justify-center font-bold">6</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">06. Complete Troubleshooting FAQ</h2>
          </div>
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Issue: &ldquo;My audio recording stopped at 3 minutes&rdquo;</h3>
              <p className="text-slate-600 leading-relaxed">
                <strong>Solution:</strong> This is an intentional system guard. Voice memos are limited to 3 minutes (180 seconds) to ensure the AI distills high-density takeaways. If you have a longer architectural thesis, break it into two distinct voice memos.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Issue: &ldquo;Generate Post button is disabled / Word limit reached&rdquo;</h3>
              <p className="text-slate-600 leading-relaxed">
                <strong>Solution:</strong> The text field strictly enforces a 100-word limit. Check the live word count badge under the text box. Reduce your text to 4–5 core sentences or switch to the voice recorder for up to 450 words of transcribed reasoning.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Issue: &ldquo;Telegram bot says Not Paired or doesn&apos;t respond&rdquo;</h3>
              <p className="text-slate-600 leading-relaxed">
                <strong>Solution:</strong> Go to your VoiceSpread dashboard, copy your one-time Telegram pairing token, open @VoiceSpread_bot, and send <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">/start &lt;token&gt;</code>. Once paired, the bot will confirm with a green welcome banner.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Issue: &ldquo;Critic Score below 8.0 / Slop Detected&rdquo;</h3>
              <p className="text-slate-600 leading-relaxed">
                <strong>Solution:</strong> The engine rejected generic phrasing. Click <em>&ldquo;Re-roll with Gemini&rdquo;</em> in the Web Studio or re-record your voice memo citing specific numbers, tech stack names, and trade-offs rather than broad generalizations.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Issue: &ldquo;LinkedIn or 𝕏 authorization expired&rdquo;</h3>
              <p className="text-slate-600 leading-relaxed">
                <strong>Solution:</strong> OAuth tokens periodically require renewal per LinkedIn security policy. Visit your VoiceSpread Settings or Onboarding page and click <em>&ldquo;Reconnect LinkedIn&rdquo;</em> to refresh your official OAuth credentials in one click.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-center text-white space-y-4 shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Turn Voice Notes into LinkedIn Authority?</h2>
          <p className="text-sm text-blue-100 max-w-xl mx-auto">
            Test the live voice intake in our interactive Web Studio or link @VoiceSpread_bot on Telegram today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/signup"
              className="px-6 py-3 rounded-xl bg-white text-blue-700 font-bold text-xs hover:bg-blue-50 transition shadow-sm"
            >
              Start 14-Day Founder Trial →
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl bg-blue-800/80 hover:bg-blue-800 text-white font-bold text-xs border border-blue-400/40 transition"
            >
              Open Web Studio
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <VoiceSpreadLogo iconOnly height={20} />
            <span className="font-bold text-slate-700">VoiceSpread Documentation & User Guide</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-blue-600 transition">Home</Link>
            <Link href="/taplio-alternatives" className="hover:text-blue-600 transition">Alternatives</Link>
            <Link href="/privacy" className="hover:text-blue-600 transition">Privacy</Link>
            <Link href="/terms" className="hover:text-blue-600 transition">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
