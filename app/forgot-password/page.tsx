'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  async function handleSendReset(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsSuccess(true);
        // Start 60-second cooldown timer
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
      } else {
        setErrorMessage(data.error || 'Failed to dispatch reset link. Please try again.');
      }
    } catch {
      setErrorMessage('Network error while requesting password reset. Please check your connection.');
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
            <Link
              href="/login"
              className="text-xs font-bold text-slate-600 hover:text-slate-900 transition"
            >
              Back to Log In
            </Link>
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
          {!isSuccess ? (
            <>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60 mb-2">
                  Account Recovery
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Reset your password
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your registered work email and we&apos;ll send you a secure link to reset your password.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium space-y-1 animate-shake">
                  <div className="font-bold flex items-center gap-1.5">
                    <span>⚠️</span> Reset Notice
                  </div>
                  <div>{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleSendReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Email Address
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@yourcompany.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isLoading ? 'Sending Recovery Link...' : 'Send Password Reset Link →'}
                </button>
              </form>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Remember your password?</span>
                <Link href="/login" className="font-bold text-blue-600 hover:text-blue-700">
                  Log In →
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center space-y-5 py-4 animate-fadeIn">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl mx-auto flex items-center justify-center text-2xl shadow-xs">
                ✉️
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-slate-900">
                  Check your inbox
                </h2>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  If an account exists for <span className="font-bold text-slate-900">{email}</span>, we have dispatched a single-use recovery link. Please check your inbox and spam folder.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500 text-left space-y-1">
                <span className="font-bold text-slate-700">🔒 Security Note:</span>
                <p>The password reset link is time-sensitive and will expire in 60 minutes. It can only be used once.</p>
              </div>

              <div className="pt-2 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isLoading}
                  onClick={handleSendReset}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50 transition cursor-pointer"
                >
                  {resendCooldown > 0
                    ? `Didn't get the email? Resend in ${resendCooldown}s`
                    : 'Resend Password Reset Link'}
                </button>

                <Link
                  href="/login"
                  className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition block text-center"
                >
                  ← Return to Log In
                </Link>
              </div>
            </div>
          )}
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
