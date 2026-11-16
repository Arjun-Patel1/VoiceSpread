'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveClientSession } from '@/lib/client-session';

/**
 * SupabaseAuthHandler
 * Intercepts Supabase Auth URL hash fragments (#access_token=..., #error=..., type=signup, type=recovery)
 * that occur when users click email confirmation links or OAuth redirects.
 * Automatically synchronizes cookies, stores client session, and routes the founder to their dashboard.
 */
export function SupabaseAuthHandler() {
  const router = useRouter();
  const [verifying, setVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Verifying your email and authenticating workspace...');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hash = window.location.hash;
    if (!hash || !hash.includes('access_token')) {
      // Check if there's an error fragment (e.g., expired token)
      if (hash && hash.includes('error_description')) {
        const params = new URLSearchParams(hash.substring(1));
        const errorDesc = params.get('error_description');
        if (errorDesc) {
          console.warn('[Supabase Auth Fragment Error]:', errorDesc);
          window.history.replaceState(null, '', window.location.pathname);
          router.push(`/login?error=${encodeURIComponent(errorDesc)}`);
        }
      }
      return;
    }

    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const type = params.get('type');

    // 1. Password Recovery Redirect
    if (type === 'recovery') {
      window.location.href = `/reset-password${hash}`;
      return;
    }

    // 2. Email Confirmation or Magic Link / Session Token
    if (accessToken) {
      setVerifying(true);
      setStatusMessage('✓ Email confirmed! Activating your Founder Dashboard...');

      (async () => {
        try {
          const res = await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken, refreshToken }),
          });

          const data = await res.json();
          if (res.ok && data.success && data.user) {
            saveClientSession(data.user);
            window.history.replaceState(null, '', window.location.pathname);
            window.location.href = '/dashboard?verified=true&signup=success';
          } else {
            console.warn('[SupabaseAuthHandler] Session sync note:', data);
            window.location.href = '/dashboard?verified=true';
          }
        } catch (err) {
          console.error('[SupabaseAuthHandler] Error syncing session:', err);
          window.location.href = '/dashboard?verified=true';
        }
      })();
    }
  }, [router]);

  if (!verifying) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl space-y-4 animate-scaleUp">
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center text-2xl mx-auto">
          🔐
        </div>
        <div className="space-y-1">
          <h3 className="font-extrabold text-base text-slate-900">Activating Founder Workspace</h3>
          <p className="text-xs text-slate-500">{statusMessage}</p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2 text-xs font-semibold text-blue-600">
          <span className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Opening your dashboard...</span>
        </div>
      </div>
    </div>
  );
}
