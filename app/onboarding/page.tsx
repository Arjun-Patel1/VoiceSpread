'use client';

import { useState } from 'react';

export default function OnboardingPage() {
  const [headline, setHeadline] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [bio, setBio] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    headlineScore: number;
    revisedHeadline: string;
    recommendedPillars: string[];
    toneKeywords: string[];
    contrarianBeliefs: string[];
  } | null>(null);
  const [pairingLink, setPairingLink] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    if (!headline || !targetAudience) return;

    setIsAuditing(true);
    try {
      const res = await fetch('/api/onboarding/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentHeadline: headline, targetAudience, bioSummary: bio }),
      });
      const data = await res.json();
      setAuditResult(data);
    } catch (err) {
      console.error('Audit failed:', err);
    } finally {
      setIsAuditing(false);
    }
  }

  async function handleCompleteSetup() {
    if (!auditResult) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: auditResult.revisedHeadline || headline,
          targetAudience,
          corePillars: auditResult.recommendedPillars,
          toneKeywords: auditResult.toneKeywords,
          contrarianBeliefs: auditResult.contrarianBeliefs,
        }),
      });
      const data = await res.json();
      setPairingLink(data.telegramDeepLink);
      setPairingCode(data.code);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full mx-auto space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <span>Step 1 of 2</span>
            <span>•</span>
            <span>AI Founder Positioning</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Onboard Your Founder Voice
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Enter your current LinkedIn headline and target audience. Our 360Brew AI engine will audit your profile, optimize your positioning, and extract 3 core content pillars.
          </p>
        </div>

        {!pairingLink ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
            <form onSubmit={handleAudit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Current LinkedIn Headline
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Founder & CEO @ Acme Inc | Building Developer Tools"
                  className="mt-1 block w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2.5 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Target B2B Audience
                </label>
                <input
                  type="text"
                  required
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g. Seed-to-Series A Founders, CTOs, Engineering Leaders"
                  className="mt-1 block w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2.5 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Quick Background / Bio (Optional)
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Ex-Stripe engineer, building B2B dev tools. Bootstrapped to $50k MRR..."
                  className="mt-1 block w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2.5 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isAuditing}
                className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none transition disabled:opacity-50"
              >
                {isAuditing ? 'Auditing with Gemini 2.5 Flash...' : 'Run 360Brew Profile Audit'}
              </button>
            </form>

            {auditResult && (
              <div className="pt-6 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Audit Results</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/20">
                    Score: {auditResult.headlineScore}/100
                  </span>
                </div>

                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                  <span className="text-xs font-semibold text-blue-400 uppercase">Recommended High-Status Headline</span>
                  <p className="text-sm text-slate-200 font-medium">{auditResult.revisedHeadline}</p>
                </div>

                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase block mb-2">3 Core Content Pillars</span>
                  <div className="grid grid-cols-1 gap-2">
                    {auditResult.recommendedPillars.map((p, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-xs font-medium text-slate-300 flex items-center gap-2">
                        <span className="text-blue-400 font-bold">{idx + 1}.</span> {p}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCompleteSetup}
                  disabled={isSaving}
                  className="w-full inline-flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-500 transition disabled:opacity-50"
                >
                  {isSaving ? 'Saving BrandBrain...' : 'Save BrandBrain & Connect Telegram →'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-xl text-center space-y-6">
            <div className="w-16 h-16 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mx-auto text-2xl">
              ✈️
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Connect Telegram Bot</h2>
              <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
                Pair your account with the Go-Online Telegram Bot to start creating LinkedIn posts via voice notes.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg max-w-sm mx-auto">
              <span className="text-xs uppercase text-slate-500 font-semibold block mb-1">Your Pairing Code</span>
              <code className="text-sm font-mono text-blue-400 font-bold select-all">{pairingCode}</code>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={pairingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex justify-center items-center py-2.5 px-6 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition"
              >
                Open Telegram & Pair (1-Tap) 🚀
              </a>
              <a
                href="/dashboard"
                className="inline-flex justify-center items-center py-2.5 px-6 rounded-lg text-sm font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
              >
                Go to Dashboard →
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
