'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';
import { usePageAnalytics } from '@/lib/use-page-analytics';
import { trackCtaClick } from '@/lib/telemetry';
import { getClientSession, saveClientSession, clearClientSession } from '@/lib/client-session';

export default function LoginPage() {
  usePageAnalytics('/login');
  const router = useRouter();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Handle URL notice parameters or redirect if active verified session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.get('notice') === 'account_deleted' || url.searchParams.get('deleted') === '1') {
        clearClientSession();
        setInfoMessage('✓ Your account has been deleted.');
        return;
      }
      if (url.searchParams.get('signed_out') === '1' || url.searchParams.has('logout')) {
        clearClientSession();
        setInfoMessage('✓ You have been signed out successfully. Enter your credentials to sign in.');
        return;
      }
      if (url.searchParams.get('reset') === 'success') {
        clearClientSession();
        setInfoMessage('✓ Password updated successfully! Please log in with your new password.');
        return;
      }
      if (url.searchParams.get('verified') === 'true') {
        setInfoMessage('✓ Email confirmed! You can now log in with your credentials.');
        return;
      }
      if (url.searchParams.get('error')) {
        setErrorMessage(decodeURIComponent(url.searchParams.get('error')!));
        return;
      }
    }
    const session = getClientSession();
    if (session?.userId && session?.email) {
      router.replace('/dashboard');
    }
  }, [router]);

  async function handleResendVerification() {
    if (!unconfirmedEmail || resendCooldown > 0) return;
    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: unconfirmedEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.alreadyConfirmed) {
          setErrorMessage(null);
          setInfoMessage('✓ This email is already verified! If you forgot your password, please click "Forgot password?" below to reset it.');
        } else {
          setInfoMessage(`✓ Verification email sent to ${unconfirmedEmail}. Please check your Gmail inbox and spam folder.`);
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
        setErrorMessage(data?.error || 'Failed to resend confirmation email.');
      }
    } catch {
      setErrorMessage('Network error while requesting verification email.');
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!emailOrUsername.trim()) {
      setErrorMessage('Please enter your email or username.');
      return;
    }

    if (!password || !password.trim()) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    trackCtaClick('cta_login_submit', 'Log In Submit', { emailOrUsername }, '/login');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailOrUsername.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.user) {
        setUnconfirmedEmail(null);
        // Persist session identity in localStorage & 365-day cookies for seamless continuity
        saveClientSession(data.user);
        router.push('/dashboard');
      } else {
        if (data?.needsEmailConfirmation) {
          setUnconfirmedEmail(data.email || emailOrUsername.trim());
        }
        const rawErr = data?.error;
        let displayError = 'Invalid credentials. Please verify your email and password, or create an account.';
        if (rawErr && typeof rawErr === 'string') {
          if (rawErr.includes('prisma') || rawErr.includes('invocation') || rawErr.includes('database') || rawErr.includes('supabase.co')) {
            displayError = 'Our authentication service is undergoing brief maintenance. Please try again shortly.';
          } else {
            displayError = rawErr;
          }
        }
        setErrorMessage(displayError);
      }
    } catch {
      setErrorMessage('Network error during login. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Sticky Blur Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <VoiceSpreadLogo iconOnly height={32} className="group-hover:scale-105 transition-transform" />
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">VoiceSpread</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline">Don&apos;t have an account?</span>
            <Link
              href="/signup"
              className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition shadow-2xs"
            >
              Sign Up →
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-12 flex flex-col justify-center">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60 mb-2">
              Founder Access
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Log in to your workspace
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Access your review queue, BrandBrain DNA, and automated LinkedIn &amp; 𝕏 publishers.
            </p>
          </div>

          {infoMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <span>🛡️</span> Notice
              </div>
              <div>{infoMessage}</div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium space-y-2 animate-shake">
              <div className="font-bold flex items-center gap-1.5">
                <span>⚠️</span> Authentication Notice
              </div>
              <div>{errorMessage}</div>
              {unconfirmedEmail && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendCooldown > 0}
                    className="w-full py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                  >
                    {resendCooldown > 0
                      ? `Resend Link in ${resendCooldown}s`
                      : `Resend Verification Email to ${unconfirmedEmail}`}
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Work Email or Username
              </label>
              <input
                type="text"
                required
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="founder@yourcompany.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Password
                </label>
                <div className="flex items-center gap-2">
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-semibold text-slate-500 hover:text-blue-600 transition"
                  >
                    Forgot password?
                  </Link>
                  <span className="text-slate-300 text-[10px]">&bull;</span>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isLoading ? 'Verifying Credentials...' : 'Log In to Dashboard →'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>New founder?</span>
            <Link href="/signup" className="font-bold text-blue-600 hover:text-blue-700">
              Start Free Brand Audit →
            </Link>
          </div>
        </div>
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
          <span>&bull;</span>
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Homepage
          </Link>
        </div>
        <div>
          © 2026 VoiceSpread Inc. Grounded AI Ghostwriting Engine. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

