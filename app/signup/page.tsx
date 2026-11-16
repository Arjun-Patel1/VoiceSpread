'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';
import { usePageAnalytics } from '@/lib/use-page-analytics';
import { trackCtaClick } from '@/lib/telemetry';
import { getClientSession, saveClientSession } from '@/lib/client-session';

function SignupContent() {
  usePageAnalytics('/signup');
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read URL query parameters immediately on initial mount
  const paramEmail = searchParams.get('email') || '';
  const paramName = searchParams.get('name') || '';
  const paramTier = searchParams.get('tier') || '';
  const paramInterval = searchParams.get('interval') || '';
  const paramLeadId = searchParams.get('leadId') || '';

  // If already signed in on this device, automatically redirect to dashboard
  useEffect(() => {
    const session = getClientSession();
    if (session?.userId && session?.email) {
      router.replace('/dashboard');
    }
  }, [router]);

  // Wizard Step: 1 = Fast Account Intake, 2 = Email Confirmation & Dashboard Ready
  const [step, setStep] = useState<1 | 2>(1);

  // Form Fields - Account & Company Intake
  const [name, setName] = useState(paramName);
  const [email, setEmail] = useState(paramEmail);
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(paramEmail ? paramEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '') : '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('B2B_SAAS');
  const [companyStage, setCompanyStage] = useState('BOOTSTRAPPED');
  const [selectedTier, setSelectedTier] = useState<string | null>(paramTier ? paramTier.toUpperCase() : null);
  const [selectedInterval, setSelectedInterval] = useState(paramInterval ? paramInterval.toUpperCase() : 'MONTHLY');
  const [leadId, setLeadId] = useState<string | null>(paramLeadId || null);

  // Keep state updated if search parameters change dynamically
  useEffect(() => {
    const pEmail = searchParams.get('email');
    const pName = searchParams.get('name');
    const pTier = searchParams.get('tier');
    const pInterval = searchParams.get('interval');
    const pLeadId = searchParams.get('leadId');

    if (pEmail && !email) {
      setEmail(pEmail);
      if (!username) {
        setUsername(pEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, ''));
      }
    }
    if (pName && !name) {
      setName(pName);
    }
    if (pTier) {
      setSelectedTier(pTier.toUpperCase());
    }
    if (pInterval) {
      setSelectedInterval(pInterval.toUpperCase());
    }
    if (pLeadId) {
      setLeadId(pLeadId);
    }
  }, [searchParams]);

  // Optional Knowledge Base Upload (Up to 10MB)
  const [knowledgeFile, setKnowledgeFile] = useState<File | null>(null);

  // UI & Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  function handleKnowledgeFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage(`File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum 10MB limit.`);
      return;
    }
    setKnowledgeFile(file);
    setErrorMessage(null);
  }

  // Auto-fill company name and username as founder types
  function handleWebsiteChange(val: string) {
    setCompanyWebsite(val);
    if (!companyName && val) {
      try {
        const cleaned = val.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0];
        const nameCandidate = cleaned.split('.')[0];
        if (nameCandidate) {
          setCompanyName(nameCandidate.charAt(0).toUpperCase() + nameCandidate.slice(1));
        }
      } catch {
        // ignore
      }
    }
  }

  function handleEmailChange(val: string) {
    setEmail(val);
    if (!username && val.includes('@')) {
      setUsername(val.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, ''));
    }
  }

  // 1-Step Fast Submit -> POST /api/auth/signup
  async function handleAccountSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }
    if (!companyWebsite || companyWebsite.length < 4) {
      setErrorMessage('Please enter your company website URL (e.g., https://yourcompany.com).');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    trackCtaClick('cta_signup_fast_submit', 'Start Founder Trial', { email, industry, companyStage }, '/signup');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name: name || 'Founder',
          username: username || email.split('@')[0],
          phoneNumber,
          companyWebsite,
          companyName: companyName || 'Company',
          industry,
          companyStage,
          tier: (selectedTier || 'PRO').toUpperCase(),
          billingInterval: (selectedInterval || 'MONTHLY').toUpperCase(),
          leadId: leadId || undefined,
          archetypePreference: 'CONTRARIAN',
          approvalPreference: 'HIL',
          cadencePreference: 'MON_WED_FRI',
          scheduleTime: '07:00',
          publishTime: '09:30',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          targetRegion: 'GLOBAL',
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // STRICT EMAIL GATE: Do NOT issue client session until founder clicks Gmail confirmation link!
        // Session will be securely established via /api/auth/callback upon link click.

        // Upload optional knowledge base document if selected
        if (knowledgeFile) {
          try {
            const formData = new FormData();
            formData.append('file', knowledgeFile);
            if (data.user?.id) formData.append('userId', data.user.id);
            formData.append('email', email);
            await fetch('/api/knowledge-base/upload', {
              method: 'POST',
              body: formData,
            });
          } catch (uploadErr) {
            console.warn('[Signup] Knowledge Base background upload error:', uploadErr);
          }
        }

        setStep(2); // Transition directly to Success / Email Confirmation screen
      } else {
        const rawErr = data?.error;
        let displayError = 'Registration failed. Please check your inputs.';
        if (rawErr && typeof rawErr === 'string') {
          if (rawErr.includes('prisma') || rawErr.includes('invocation') || rawErr.includes('database') || rawErr.includes('supabase.co')) {
            displayError = 'Our service is undergoing brief maintenance. Please try again in a few moments.';
          } else {
            displayError = rawErr;
          }
        }
        setErrorMessage(displayError);
      }
    } catch {
      setErrorMessage('Network error during registration. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  // Resend Supabase Email Confirmation Link
  async function handleResendEmail() {
    if (resendCooldown > 0) return;
    setResendMessage(null);

    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.alreadyConfirmed) {
          setResendMessage(`✓ This email (${email}) is already verified! Click "Log In to Workspace" below to access your account.`);
        } else {
          setResendMessage(`✓ ${data.message || `Verification email re-sent to ${email}!`}`);
          setResendCooldown(60);
          const timer = setInterval(() => {
            setResendCooldown((prev) => {
              if (prev <= 1) {
                clearInterval(timer);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        }
      } else {
        setResendMessage(`⚠️ ${data?.error || 'Failed to re-send verification email.'}`);
      }
    } catch {
      setResendMessage('⚠️ Network error while requesting email resend.');
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-200/90 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <VoiceSpreadLogo iconOnly height={32} className="group-hover:scale-105 transition-transform" />
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">VoiceSpread</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline">Already registered?</span>
            <Link
              href="/login"
              className="text-xs font-bold px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 transition shadow-2xs"
            >
              Log In →
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-8 sm:py-12">
        {/* Progress Tracker: Sleek 2-Step Indicator */}
        <div className="flex items-center justify-between mb-8 px-2 max-w-xs mx-auto">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition ${
                step >= 1 ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
              }`}
            >
              1
            </div>
            <span className={`text-xs font-bold ${step >= 1 ? 'text-slate-900' : 'text-slate-400'}`}>
              Account &amp; Venture
            </span>
          </div>

          <div className="flex-1 h-0.5 mx-3 bg-slate-200" />

          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition ${
                step >= 2 ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
              }`}
            >
              2
            </div>
            <span className={`text-xs font-bold ${step >= 2 ? 'text-emerald-700' : 'text-slate-400'}`}>
              Ready &amp; Dashboard
            </span>
          </div>
        </div>

        {/* Global Error Notice */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between shadow-2xs animate-fadeIn">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-slate-400 hover:text-slate-700 font-bold ml-2">
              ×
            </button>
          </div>
        )}

        {/* ===================================================================== */}
        {/* STEP 1: ZERO-FRICTION FAST ACCOUNT CREATION */}
        {/* ===================================================================== */}
        {step === 1 && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
            {selectedTier && (
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  <span>
                    <strong>14-Day Free Trial Activated:</strong> {selectedTier === 'STARTER'
                      ? (selectedInterval === 'ANNUAL' ? 'Starter ($24/mo annual)' : 'Starter ($29/mo)')
                      : selectedTier === 'SCALE'
                      ? (selectedInterval === 'ANNUAL' ? 'Scale & Executive ($143/mo annual)' : 'Scale & Executive ($179/mo)')
                      : (selectedInterval === 'ANNUAL' ? 'Founder Pro ($79/mo annual)' : 'Founder Pro ($99/mo)')
                    } tier locked in with 20% founder discount.
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white">
                  VIP
                </span>
              </div>
            )}
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create your VoiceSpread account</h1>
              <p className="text-xs text-slate-500 mt-1">
                Tell us about your venture. We ground your AI ghostwriter directly on your company website.
              </p>
            </div>

            <form onSubmit={handleAccountSubmit} className="space-y-4">
              {/* Company Website URL - PROMINENT ANCHOR */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-blue-900">
                  Company Website URL <span className="text-blue-600">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs">
                    🌐
                  </span>
                  <input
                    type="url"
                    required
                    value={companyWebsite}
                    onChange={(e) => handleWebsiteChange(e.target.value)}
                    placeholder="https://yourcompany.com"
                    className="w-full pl-8 pr-4 py-2.5 bg-white border border-blue-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 shadow-2xs font-mono"
                  />
                </div>
                <p className="text-[11px] text-blue-700">
                  ✨ VoiceSpread automatically extracts your product mechanism, target ICP, and positioning from this URL.
                </p>
              </div>

              {/* Optional Company Knowledge Base - Stored with company info */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                    Company Knowledge Base <span className="text-slate-400 font-normal lowercase">(optional • up to 10MB)</span>
                  </label>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                    .pdf, .docx, .txt, .md
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Upload your whitepaper, pitch deck, product architecture spec, or case study alongside your website.
                  Our AI extracts your empirical metrics and technical mechanisms for hyper-grounded posts.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-slate-400 text-xs font-bold text-slate-700 shadow-2xs transition">
                    <span>{knowledgeFile ? '📄 Change Document' : '📁 Upload Document (Up to 10MB)'}</span>
                    <input
                      type="file"
                      accept=".pdf,.docx,.doc,.txt,.md,.markdown,.json,.csv"
                      onChange={handleKnowledgeFileChange}
                      className="hidden"
                    />
                  </label>
                  {knowledgeFile && (
                    <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <span className="truncate max-w-[180px]">{knowledgeFile.name}</span>
                      <span className="text-[10px] text-slate-400">({(knowledgeFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                      <button
                        type="button"
                        onClick={() => setKnowledgeFile(null)}
                        className="text-rose-500 hover:text-rose-700 font-bold text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Full Name & Work Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Founder Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Arjun Sharma"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder="founder@company.com"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Password & Username */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username / Handle</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs font-mono">
                      @
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="username"
                      className="w-full pl-7 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Company Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company / Project Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme AI"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number <span className="text-slate-400 font-normal">(Optional for Telegram/SMS)</span>
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Industry & Company Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="B2B_SAAS">B2B SaaS / Enterprise</option>
                    <option value="AI_ML">AI / Machine Learning</option>
                    <option value="DEVTOOLS">Developer Tools / Infra</option>
                    <option value="FINTECH">FinTech / Crypto</option>
                    <option value="CLIMATETECH">ClimateTech / CleanTech</option>
                    <option value="AGENCY">Agency / Consulting</option>
                    <option value="CONSUMER">Consumer / DTC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Stage</label>
                  <select
                    value={companyStage}
                    onChange={(e) => setCompanyStage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="BOOTSTRAPPED">Bootstrapped / Profitable</option>
                    <option value="SEED">Pre-Seed / Seed ($500k - $2M)</option>
                    <option value="SERIES_A">Series A+ ($5M+ Raised)</option>
                    <option value="SOLO">Solo Founder / Indie Hacker</option>
                    <option value="GROWTH">Growth Scale-up</option>
                  </select>
                </div>
              </div>

              {/* Founder Flexibility Note */}
              <div className="p-3 bg-blue-50/70 border border-blue-200/70 rounded-xl text-blue-900 text-xs">
                💡 <strong>Instant Setup in Dashboard:</strong> You can configure your 𝕏, Personal LinkedIn, and Company Page destinations, posting cadences, and brand voice anytime directly in your Founder Dashboard.
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating Account &amp; Grounding AI...</span>
                  </>
                ) : (
                  <>
                    <span>Start 14-Day Founder Trial →</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* ===================================================================== */}
        {/* STEP 2: SUPABASE EMAIL CONFIRMATION & DASHBOARD ACCESS */}
        {/* ===================================================================== */}
        {step === 2 && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 shadow-xs text-center space-y-6 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-3xl mx-auto shadow-2xs">
              📬
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Confirm your email</h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Supabase Auth has dispatched a secure verification link to:
              </p>
              <div className="inline-block px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-blue-700">
                {email}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs text-slate-600 space-y-2">
              <span className="font-bold text-slate-800 block">Next Steps:</span>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Check your inbox (and spam folder) for the confirmation email from Supabase.</li>
                <li>Click the confirmation link to verify your identity.</li>
                <li>Your company website (<code className="text-blue-600 font-mono">{companyWebsite}</code>) is grounded and ready for your first voice take.</li>
              </ol>
            </div>

            {resendMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold animate-fadeIn">
                {resendMessage}
              </div>
            )}

            {/* Security Notice */}
            <div className="p-3 bg-amber-50/80 border border-amber-200/90 rounded-xl text-amber-900 text-xs text-left flex items-start gap-2">
              <span className="text-base leading-none">🔒</span>
              <p>
                <strong>Security Verification:</strong> Dashboard access is locked until your email is confirmed.
                Please click the link in your email to activate your workspace.
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-1">
              <a
                href={email.endsWith('@gmail.com') ? 'https://mail.google.com' : 'https://mail.google.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Open Email Inbox</span>
                <span>↗</span>
              </a>

              <button
                type="button"
                onClick={handleResendEmail}
                disabled={resendCooldown > 0}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition disabled:opacity-50 cursor-pointer"
              >
                {resendCooldown > 0
                  ? `Resend Verification Link in ${resendCooldown}s`
                  : 'Didn’t receive the email? Resend verification link'}
              </button>

              <div className="pt-2">
                <Link href="/login" className="text-xs font-semibold text-slate-500 hover:text-blue-600 transition">
                  ← Already verified? Log In to Workspace
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400 space-y-2">
        <div className="flex items-center justify-center gap-4 text-xs font-semibold text-slate-500">
          <Link href="/terms" className="hover:text-blue-600 transition-colors">
            Terms of Service
          </Link>
          <span>&bull;</span>
          <Link href="/privacy" className="hover:text-blue-600 transition-colors">
            Privacy Policy
          </Link>
        </div>
        <div>
          © 2026 VoiceSpread Inc. Grounded AI Ghostwriting Engine. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Preparing VoiceSpread Founder Intake...</p>
        </div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
