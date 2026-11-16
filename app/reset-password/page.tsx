'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import { saveClientSession } from '@/lib/client-session';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifyingToken, setIsVerifyingToken] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Password strength calculation
  function getPasswordStrength(pass: string): { score: number; label: string; color: string } {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 12) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 25, label: 'Weak', color: 'bg-rose-500' };
    if (score === 3) return { score: 50, label: 'Fair', color: 'bg-amber-500' };
    if (score === 4) return { score: 75, label: 'Strong', color: 'bg-blue-500' };
    return { score: 100, label: 'Excellent', color: 'bg-emerald-500' };
  }

  const strength = getPasswordStrength(password);

  // Token & Recovery Session Initialization
  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseBrowserClient();

    async function initRecovery() {
      try {
        // 1. Check for PKCE Authorization Code in query params (?code=...)
        const code = searchParams.get('code');
        if (code) {
          const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            console.warn('[Recovery Code Exchange Notice]:', exchangeError.message);
          } else if (exchangeData.session) {
            if (mounted) {
              setIsTokenValid(true);
              setUserEmail(exchangeData.session.user.email || null);
              setUserId(exchangeData.session.user.id || null);
              setIsVerifyingToken(false);
              return;
            }
          }
        }

        // 2. Check for active recovery session or hash fragment
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          if (mounted) {
            setIsTokenValid(true);
            setUserEmail(sessionData.session.user.email || null);
            setUserId(sessionData.session.user.id || null);
            setIsVerifyingToken(false);
            return;
          }
        }

        // 3. Listen to Supabase Auth State Change (PASSWORD_RECOVERY event)
        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
            if (mounted) {
              setIsTokenValid(true);
              setUserEmail(session?.user.email || null);
              setUserId(session?.user.id || null);
              setIsVerifyingToken(false);
            }
          }
        });

        // If after 2.5s no valid recovery token was detected, mark as expired/invalid
        setTimeout(() => {
          if (mounted) {
            setIsVerifyingToken(false);
          }
        }, 2500);

        return () => {
          authListener?.subscription.unsubscribe();
        };
      } catch (err) {
        console.error('[Recovery Token Verification Error]:', err);
        if (mounted) {
          setIsVerifyingToken(false);
        }
      }
    }

    initRecovery();

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both inputs.');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();

      // 1. Update Password in Supabase Auth
      const { data: updateData, error: updateError } = await supabase.auth.updateUser({
        password: password.trim(),
      });

      if (updateError) {
        setErrorMessage(updateError.message || 'Failed to update password. Please request a new reset link.');
        setIsLoading(false);
        return;
      }

      const activeEmail = updateData.user?.email || userEmail;
      const activeUserId = updateData.user?.id || userId;

      // 2. Synchronize Session with PostgreSQL & Cookies via Backend API
      try {
        const syncRes = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: activeEmail,
            userId: activeUserId,
          }),
        });

        const syncData = await syncRes.json();
        if (syncRes.ok && syncData.user) {
          saveClientSession(syncData.user);
        }
      } catch (syncErr) {
        console.warn('[Reset Password] Session sync warning (non-fatal):', syncErr);
      }

      setIsSuccess(true);

      // Auto-redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch {
      setErrorMessage('Network error during password update. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
      {isVerifyingToken ? (
        <div className="text-center py-8 space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-600">
            Verifying secure password recovery link...
          </p>
        </div>
      ) : !isTokenValid && !isSuccess ? (
        <div className="text-center space-y-5 py-4 animate-fadeIn">
          <div className="w-14 h-14 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl mx-auto flex items-center justify-center text-2xl shadow-xs">
            ⚠️
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Reset Link Expired or Invalid
            </h2>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              This password recovery link has already been used or has expired. For your security, recovery links are valid for 60 minutes only.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/forgot-password"
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition block text-center"
            >
              Request a New Reset Link →
            </Link>

            <Link
              href="/login"
              className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition block text-center"
            >
              ← Back to Log In
            </Link>
          </div>
        </div>
      ) : isSuccess ? (
        <div className="text-center space-y-5 py-4 animate-fadeIn">
          <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl mx-auto flex items-center justify-center text-2xl shadow-xs">
            ✓
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Password Updated Successfully!
            </h2>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Your new password is now active. Your session has been established and you are being redirected to your workspace.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/dashboard"
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition block text-center"
            >
              Enter Dashboard Now →
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/60 mb-2">
              Identity Verified
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Create a new password
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Choose a strong password for <span className="font-bold text-slate-800">{userEmail || 'your account'}</span>.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-medium space-y-1 animate-shake">
              <div className="font-bold flex items-center gap-1.5">
                <span>⚠️</span> Notice
              </div>
              <div>{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  New Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 transition"
              />

              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-slate-500">Strength:</span>
                    <span className={strength.color.replace('bg-', 'text-')}>{strength.label}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} transition-all duration-300`}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isLoading ? 'Updating Password...' : 'Save New Password & Log In →'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center text-xs text-slate-500">
            <Link href="/login" className="font-semibold text-slate-600 hover:text-blue-600">
              ← Cancel and Return to Log In
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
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
          </div>
        </div>
      </header>

      {/* Main Content Area wrapped in Suspense Boundary */}
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-12 flex flex-col justify-center">
        <Suspense
          fallback={
            <div className="bg-white border border-slate-200/90 rounded-2xl p-8 shadow-xs text-center space-y-3">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-600">Loading recovery session...</p>
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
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
