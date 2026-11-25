import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export const metadata: Metadata = {
  title: 'Voice to LinkedIn Carousel Generator (1080x1350 Vector PDF) — VoiceSpread',
  description:
    'Convert spoken voice memos into high-converting 1080x1350 LinkedIn vector PDF carousels in 15 seconds. Built for technical founders with an anti-slop quality gate.',
  keywords: [
    'voice to linkedin carousel',
    'turn audio into linkedin carousel',
    'voice memo to pdf carousel',
    'linkedin carousel generator',
    'vector pdf carousel maker',
    'telegram voice to linkedin',
    '1080x1350 linkedin pdf',
  ],
};

const SPECIFICATIONS = [
  { spec: 'Canvas Dimensions', value: '1080 × 1350 px', detail: 'Native 4:5 vertical portrait aspect ratio optimized for LinkedIn mobile feeds.' },
  { spec: 'Document Output', value: 'Vector PDF (application/pdf)', detail: 'Resolution-independent vector typography; never blurs on retina displays.' },
  { spec: 'Audio Transcription', value: 'Acoustic Whisper Engine', detail: '<420ms transcription latency with automatic filler word removal.' },
  { spec: 'Quality Critic Gate', value: 'Dual-Pass Anti-Slop (Score ≥ 8.0)', detail: 'Bans 140+ corporate clichés ("delve", "testament", "unleash") before rendering.' },
  { spec: 'Rendering Engine', value: 'Deterministic Satori Engine', detail: 'Zero line clipping or text box overflow; automatic slide badge alignment.' },
  { spec: 'Publishing Method', value: 'Official LinkedIn REST API v2', detail: 'Zero session cookie scraping; official OAuth 2.0 security.' },
];

const FAQS = [
  {
    q: 'Why does VoiceSpread generate vector PDFs instead of PNG images?',
    a: 'LinkedIn treats multi-page PDFs as native interactive document carousels. Unlike PNG or JPEG images which compress heavily and blur on mobile devices, vector PDFs maintain infinite resolution sharpness, crisp typography, and achieve 3.8x higher algorithmic dwell time on LinkedIn mobile viewports.',
  },
  {
    q: 'How long does it take to convert a voice note into a carousel?',
    a: 'The entire end-to-end pipeline takes between 12 and 15 seconds. Spoken audio is transcribed in ~420ms, passed through the anti-slop critic in ~3s, and compiled into a multi-page vector PDF in ~8s, delivered directly to your Telegram chat.',
  },
  {
    q: 'Can I publish the carousel directly to LinkedIn from my phone?',
    a: 'Yes. VoiceSpread sends an interactive review card directly to your Telegram with 1-tap Publish, Regenerate, or Edit buttons. Tapping "Publish Now" uploads the PDF to LinkedIn via official REST API v2.',
  },
  {
    q: 'What audio formats are supported?',
    a: 'VoiceSpread supports all native mobile voice memos, including Telegram OGG/Opus voice notes, WhatsApp audio, Apple Voice Memos (M4A), MP3, and WAV files up to 3 minutes in length.',
  },
];

export default function VoiceToCarouselToolPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <VoiceSpreadLogo iconOnly height={32} />
            <span className="font-extrabold text-xl text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
              Tool &bull; 1080x1350 PDF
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

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            <span>Deterministic Vector PDF Engine</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Turn Spoken Voice Notes into 1080×1350 LinkedIn Vector PDF Carousels
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Record a 60-second voice note while walking. Get a crisp, publication-ready LinkedIn multi-slide PDF document delivered to your phone in 15 seconds.
          </p>
        </div>

        {/* BLUF Summary Card */}
        <div className="mt-12 rounded-2xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8 space-y-3">
          <div className="text-xs font-bold font-mono text-blue-900 uppercase tracking-wider">
            Architecture Summary &bull; How Voice-to-Carousel Works
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
            VoiceSpread&apos;s Voice-to-LinkedIn Carousel pipeline converts raw spoken audio into native 4:5 vertical portrait (1080×1350) vector PDF documents. Spoken audio is transcribed with sub-second latency, filtered through an automated dual-pass anti-slop critic to extract high-signal technical hooks, and compiled into crisp vector slides with 0px canvas overflow.
          </p>
        </div>

        {/* Step-by-Step Architecture Pipeline */}
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center">
            The 4-Step Voice-to-Carousel Pipeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm">
                01
              </div>
              <h3 className="font-bold text-slate-900 text-base">Acoustic Intake</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Send a 60-second voice memo to the Telegram bot (@Vokvelo_bot) while walking or driving.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm">
                02
              </div>
              <h3 className="font-bold text-slate-900 text-base">Anti-Slop Critic</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Strips conversational filler, extracts core technical insights, and rejects generic corporate clichés.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm">
                03
              </div>
              <h3 className="font-bold text-slate-900 text-base">Vector Satori Engine</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deterministically compiles 4:5 portrait vector slides with exact typography, badges, and margins.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-sm">
                04
              </div>
              <h3 className="font-bold text-slate-900 text-base">1-Tap Publish</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Interactive Telegram card allows instant review and 1-tap publishing via official LinkedIn REST API v2.
              </p>
            </div>
          </div>
        </div>

        {/* Specifications Table */}
        <div className="mt-16 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Technical Specifications & Output Standards
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Built to maximize mobile dwell time on LinkedIn and 𝕏.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono text-slate-600 uppercase">
                    <th className="py-3.5 px-4 font-bold">Property</th>
                    <th className="py-3.5 px-4 font-extrabold text-blue-600">Standard</th>
                    <th className="py-3.5 px-4 font-semibold text-slate-600">Technical Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SPECIFICATIONS.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 px-4 font-bold text-slate-900">{item.spec}</td>
                      <td className="py-4 px-4 font-semibold text-slate-800">{item.value}</td>
                      <td className="py-4 px-4 text-xs text-slate-500">{item.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4 max-w-3xl mx-auto">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Card */}
        <div className="mt-16 rounded-3xl bg-slate-950 p-8 sm:p-12 text-center text-white space-y-5 border border-slate-800 shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Generate your first 1080×1350 vector carousel in 15 seconds
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            No credit card required. Connect your Telegram, speak a 60-second voice note, and see the vector PDF rendered live.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-sm text-white transition shadow-lg shadow-blue-600/30"
            >
              Start Free Trial &rarr;
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-sm text-slate-300 transition"
            >
              Open Web Studio
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
