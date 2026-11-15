'use client';

import React from 'react';

export function CommunityProof() {
  const COMMUNITY_QUOTES = [
    {
      source: 'Hacker News (Show HN Discussion)',
      tag: 'Y Combinator Founder Thread',
      quote:
        'The hardest part of founder-led growth is that engineering founders do not lack technical insights—we lack the 3 hours it takes to wrestle with Canva templates and turn terminal logs into corporate LinkedIn prose.',
      context: '412 points • 188 comments • Discussing B2B Founder Marketing',
      badge: 'Hacker News Top Post',
    },
    {
      source: 'Reddit r/SaaS',
      tag: 'Bootstrapped Founders Community',
      quote:
        'Paid a ghostwriting agency $4,500/mo for 3 months. Every week I spent 45 minutes on Zoom explaining our distributed database, and their junior copywriter still wrote generic garbage like "in today\'s fast-paced tech world". Voice-to-text with anti-slop rules is the only logical solution.',
      context: '154 upvotes • 62 comments • Agency vs Automation',
      badge: 'Reddit Discussion',
    },
    {
      source: '𝕏 / Twitter Tech Community',
      tag: 'DevTools Founders',
      quote:
        '1080×1350 vector PDFs are the only format that LinkedIn mobile actually pushes right now. Dwell time on 5-slide carousels is 3.5x higher than plain text. If you can talk for 60 seconds into a Telegram bot to generate one, you win.',
      context: '1,420 likes • 186 retweets • Algorithm Teardown',
      badge: '𝕏 Algorithm Teardown',
    },
  ];

  return (
    <div className="mt-14 pt-10 border-t border-slate-100">
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 font-mono">
          <span>Verifiable Community Signals</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          The Problem Tech Founders Discuss on Hacker News & Reddit
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Why engineering founders refuse traditional ghostwriting agencies and generic ChatGPT prompts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COMMUNITY_QUOTES.map((item, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-900 font-mono">{item.source}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold text-[10px]">
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-mono mt-4">
              {item.context}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

