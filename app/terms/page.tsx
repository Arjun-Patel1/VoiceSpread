'use client';

import React from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Navigation Header */}
      <nav className="border-b border-slate-200/90 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold tracking-tight text-xl text-slate-900 group">
            <VoiceSpreadLogo iconOnly height={28} className="group-hover:scale-105 transition" />
            <span>VoiceSpread</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/privacy" className="text-slate-600 hover:text-slate-900 transition-colors">
              Privacy Policy
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-slate-950 text-white hover:bg-blue-600 transition-all shadow-xs text-xs font-bold"
            >
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <header className="border-b border-slate-100 bg-slate-50/50 py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
            Legal &amp; Operational Agreement
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mt-4 mb-3">
            Terms of Service
          </h1>
          <p className="text-slate-600 text-base">
            Effective Date: November 2026 • Version 2.4.0
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12 prose prose-slate prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-slate-600 prose-li:text-slate-600">
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Acceptance of Terms</h2>
          <p className="text-slate-700 leading-relaxed">
            By creating an account, pairing your Telegram bot, connecting your LinkedIn or 𝕏 (Twitter) profile, or accessing any service provided by <strong>VoiceSpread</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Platform&rdquo;), you enter into a legally binding contract governed by these Terms of Service. If you do not agree to these terms, do not access or use the platform.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Description of Service</h2>
          <p className="text-slate-700 leading-relaxed">
            VoiceSpread is an autonomous founder distribution and omnichannel ghostwriting platform designed for technical founders, CTOs, and B2B leaders. The platform converts raw voice notes and technical inputs into structured social posts, 5-slide PDF carousels, developer code cards, and scheduled feed distributions across LinkedIn and 𝕏.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Intellectual Property &amp; Founder Ownership</h2>
          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 mb-4">
            <p className="text-blue-900 font-semibold text-sm mb-1">Founder IP Guarantee:</p>
            <p className="text-blue-800 text-sm leading-relaxed">
              You retain 100% intellectual property ownership of your raw voice memos, personal insights, BrandBrain guidelines, generated copy, carousel PDFs, and visual assets. VoiceSpread claims zero ownership over your published content.
            </p>
          </div>
          <p className="text-slate-700 leading-relaxed">
            We never use your proprietary product details, code snippets, or voice notes to train public or shared generative foundation models. All style extraction rules learned through your feedback loops remain strictly isolated to your private account.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Ephemeral Voice Processing &amp; AI Privacy</h2>
          <p className="text-slate-700 leading-relaxed">
            Audio submitted through Telegram or web recording is processed solely for transcription. Raw audio buffers are held ephemerally and automatically purged once transcription completes. Content synthesis is performed under strict enterprise zero-data-retention terms.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Third-Party Platform Credentials &amp; OAuth Tokens</h2>
          <p className="text-slate-700 leading-relaxed">
            When you connect your LinkedIn or 𝕏 accounts, your OAuth access tokens are encrypted at rest using AES-256-GCM encryption. You may revoke access at any moment via your Dashboard or directly within your LinkedIn or 𝕏 account settings.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Subscriptions, Storage Limits &amp; Cancellations</h2>
          <ul className="list-disc pl-5 space-y-2 text-slate-700">
            <li><strong>Starter Tier ($39/mo):</strong> 15 published posts per billing cycle, standard ghostwriting, and image covers.</li>
            <li><strong>Founder Pro Tier ($89/mo):</strong> 45 published posts per billing cycle, 5-slide Satori PDF carousels, and Dual-Engine Autopilot.</li>
            <li><strong>Scale &amp; Team Tier ($199/mo):</strong> Uncapped posts, multi-brand workspaces, bespoke vector palettes, and dedicated throughput.</li>
            <li><strong>Storage Lifecycle:</strong> Working drafts and generated media assets are automatically removed or pruned once account storage thresholds or retention cycles are reached.</li>
            <li><strong>Cancellations:</strong> You may cancel anytime via the self-serve billing portal. Your access remains active until the end of your prepaid period.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">7. Account Deletion &amp; Data Rights</h2>
          <p className="text-slate-700 leading-relaxed">
            You maintain full sovereignty over your data. Upon initiating an account deletion via your settings, all stored media and account records are permanently and securely deleted from our database.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">8. Final Publishing Authority &amp; Limitation of Liability</h2>
          <p className="text-slate-700 leading-relaxed">
            While VoiceSpread incorporates an automated Critic Quality Gate and safety checks, you are the final publishing authority. VoiceSpread is not liable for platform reach changes, algorithm updates, or third-party audience reactions resulting from your published content.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-8 mt-12">
          <p className="text-slate-500 text-sm">
            Questions regarding these Terms? Contact our team at{' '}
            <a href="mailto:legal@voicespread.com" className="text-blue-600 underline font-semibold">
              legal@voicespread.com
            </a>.
          </p>
        </section>
      </main>
    </div>
  );
}
