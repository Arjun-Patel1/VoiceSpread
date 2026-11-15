'use client';

import React, { useState } from 'react';

export function TalkToFounderSection() {
  const [copied, setCopied] = useState(false);

  function handleCopyEmail() {
    navigator.clipboard.writeText('arjunpatel89806@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 p-8 sm:p-12 overflow-hidden shadow-2xl text-white">
        {/* Glow ambient background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-400/20 text-blue-300">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span>Custom Deployments • Enterprise &amp; Portfolio Programs</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Need a More Personalised Distribution System for Your Company?
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every company has unique technical scars, tone standards, and multi-channel workflows. If you need a tailored voice engine, custom platform integrations (LinkedIn + 𝕏 + Substack), or dedicated GPU cluster routing for multiple founders or executives, let’s talk directly.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="https://calendly.com/arjunpatel89806/30min"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm text-center shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <span>📅 Book 30-Min Architecture Call</span>
              <span>→</span>
            </a>

            <div className="flex items-center gap-2">
              <a
                href="mailto:arjunpatel89806@gmail.com?subject=VoiceSpread%20Custom%20Company%20Inquiry"
                className="flex-1 sm:flex-none px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs sm:text-sm font-semibold transition text-center flex items-center justify-center gap-1.5"
              >
                <span>✉️ Email Founder Directly</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-3 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs transition cursor-pointer"
                title="Copy founder email address"
              >
                {copied ? '✓ Copied' : '📋 Copy Email'}
              </button>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-4 text-[11px] text-slate-400 font-mono">
            <span>Direct Founder Line: arjunpatel89806@gmail.com</span>
            <span>•</span>
            <span>Typical Response: &lt; 2 Hours</span>
          </div>
        </div>
      </div>
    </section>
  );
}
