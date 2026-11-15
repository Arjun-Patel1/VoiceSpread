'use client';

import React from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export default function PrivacyPolicyPage() {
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
            <Link href="/terms" className="text-slate-600 hover:text-slate-900 transition-colors">
              Terms of Service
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
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
            Enterprise Data Protection &amp; Security
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 mt-4 mb-3">
            Privacy Policy
          </h1>
          <p className="text-slate-600 text-base">
            Effective Date: November 2026 • GDPR &amp; CCPA Compliant
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12 prose prose-slate prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-slate-600 prose-li:text-slate-600">
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">1. Our Core Commitment</h2>
          <div className="p-5 rounded-2xl bg-slate-950 text-white mb-4 shadow-sm">
            <p className="font-semibold text-emerald-400 text-sm mb-1">Zero Third-Party Model Training:</p>
            <p className="text-slate-300 text-sm leading-relaxed">
              We never sell your data, broker personal information to advertisers, or train public AI models on your proprietary voice notes, private company milestones, or draft copy.
            </p>
          </div>
          <p className="text-slate-700 leading-relaxed">
            This Privacy Policy details how <strong>VoiceSpread</strong> collects, processes, and protects your information when you interact with our platform, Telegram bot, and official publishing integrations.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-2 text-slate-700">
            <li><strong>Account Identity:</strong> Your name, email address, company profile, and role provided during registration.</li>
            <li><strong>Voice Notes &amp; Text Inputs:</strong> Audio recordings and written thoughts you submit to generate drafts. Audio files are processed securely for transcription and temporary buffers are promptly discarded.</li>
            <li><strong>Brand Guidelines:</strong> Content pillars, tone preferences, and style rules you configure in BrandBrain to guide post generation.</li>
            <li><strong>Official Social Media Connections:</strong> Authorized OAuth connection tokens required to publish approved posts directly to your personal LinkedIn profile, LinkedIn company page, and 𝕏 account.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Data Retention &amp; Auto-Deletion Policy</h2>
          <p className="text-slate-700 leading-relaxed">
            To ensure efficient platform operation and respect data minimization principles:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-slate-700">
            <li><strong>Temporary Working Assets:</strong> Intermediate draft versions, temporary slide render caches, and discarded review items are periodically cleared or deleted once storage thresholds or retention limits are reached.</li>
            <li><strong>User Deletion Control:</strong> You can delete any individual post, draft, or knowledge document from your dashboard at any time.</li>
            <li><strong>Complete Account Erasure:</strong> Initiating an account deletion permanently and irreversibly purges your account records and stored assets from our systems.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Security &amp; Encryption Standards</h2>
          <p className="text-slate-700 leading-relaxed">
            All user authentication, session data, and connected account tokens are secured using industry-standard TLS encryption in transit and AES-256 encryption at rest. Publishing credentials are decrypted strictly within isolated execution environments at the precise moment of authorized post publication.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Your GDPR &amp; CCPA Rights</h2>
          <p className="text-slate-700 leading-relaxed">
            Regardless of your jurisdiction, VoiceSpread extends comprehensive data privacy rights:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-slate-700">
            <li><strong>Right to Erasure:</strong> Permanently wipe your account and all associated data with 1 click in your account settings.</li>
            <li><strong>Right to Disconnect:</strong> Revoke LinkedIn or 𝕏 publishing access at any moment with immediate token invalidation.</li>
            <li><strong>Right to Export:</strong> Request an export of your content, preferences, and analytics history.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Cookies &amp; Session Management</h2>
          <p className="text-slate-700 leading-relaxed">
            We use secure, essential session cookies solely for authentication and session integrity. We do not deploy third-party advertising or cross-site tracking cookies.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-8 mt-12">
          <p className="text-slate-500 text-sm">
            For privacy inquiries or data rights requests, please contact our team at{' '}
            <a href="mailto:privacy@voicespread.com" className="text-blue-600 underline font-semibold">
              privacy@voicespread.com
            </a>.
          </p>
        </section>
      </main>
    </div>
  );
}
