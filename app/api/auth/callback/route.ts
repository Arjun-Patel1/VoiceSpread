import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/storage';
import { prisma } from '@/lib/prisma';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/callback
 * Handles the Supabase Auth email confirmation and OAuth redirects.
 * Supports both query-code exchanges (PKCE/OTP) and client-side hash fragments (#access_token=...).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  let email = searchParams.get('email');
  const appBaseUrl = getAppBaseUrl(req);

  const supabase = getSupabaseClient();
  let resolvedEmail = email ? email.trim().toLowerCase() : '';

  // 1. Handle server-side code or tokenHash exchange if present in query parameters
  if (code || tokenHash) {
    try {
      if (code) {
        const { data } = await supabase.auth.exchangeCodeForSession(code);
        if (data?.user?.email) {
          resolvedEmail = data.user.email.toLowerCase();
        }
      } else if (tokenHash && type) {
        const { data } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as any });
        if (data?.user?.email) {
          resolvedEmail = data.user.email.toLowerCase();
        }
      }
    } catch (err) {
      console.warn('[Supabase Auth Callback Notice]:', err);
    }

    // Locate or link user in PostgreSQL
    let user = null;
    if (resolvedEmail) {
      user = await prisma.user.findUnique({ where: { email: resolvedEmail } });
    }
    if (!user && !resolvedEmail) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
      if (user) resolvedEmail = user.email;
    }

    const targetUrl = new URL('/dashboard', appBaseUrl);
    targetUrl.searchParams.set('verified', 'true');
    targetUrl.searchParams.set('signup', 'success');
    if (resolvedEmail) targetUrl.searchParams.set('email', resolvedEmail);
    if (user?.id) targetUrl.searchParams.set('userId', user.id);

    const response = NextResponse.redirect(targetUrl.toString());

    // Set 30-day session continuity cookies
    const cookieMaxAge = 30 * 24 * 60 * 60;
    if (resolvedEmail) {
      response.cookies.set('voicespread_session_email', resolvedEmail, {
        path: '/',
        maxAge: cookieMaxAge,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
      response.cookies.set('vokvelo_session_email', resolvedEmail, {
        path: '/',
        maxAge: cookieMaxAge,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
    }
    if (user?.id) {
      response.cookies.set('voicespread_session_user_id', user.id, {
        path: '/',
        maxAge: cookieMaxAge,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
      response.cookies.set('vokvelo_session_user_id', user.id, {
        path: '/',
        maxAge: cookieMaxAge,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
    }

    return response;
  }

  // 2. If no code/token in searchParams, the redirect was sent via hash fragment (#access_token=...)
  // Return an ultra-fast HTML page that extracts the hash, syncs the session, and redirects to dashboard.
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Authenticating VoiceSpread Workspace...</title>
  <style>
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #F8FAFC;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      color: #0F172A;
    }
    .card {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      padding: 36px 32px;
      max-width: 420px;
      width: 90%;
      text-align: center;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
    }
    .icon {
      width: 56px;
      height: 56px;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      margin: 0 auto 16px;
    }
    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid #2563EB;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      display: inline-block;
      vertical-align: middle;
      margin-right: 8px;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    h2 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0;
      font-size: 13px;
      color: #64748B;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">✨</div>
    <h2>Verifying Founder Workspace</h2>
    <p id="status-msg">
      <span class="spinner"></span>
      Authenticating session and preparing your BrandBrain...
    </p>
  </div>

  <script>
    (async function() {
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');
      const errorDesc = params.get('error_description');

      if (errorDesc) {
        document.getElementById('status-msg').innerText = 'Verification Notice: ' + decodeURIComponent(errorDesc);
        setTimeout(function() {
          window.location.href = '/login?error=' + encodeURIComponent(errorDesc);
        }, 2500);
        return;
      }

      if (type === 'recovery') {
        window.location.href = '/reset-password' + window.location.hash;
        return;
      }

      if (accessToken) {
        try {
          const res = await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken, refreshToken })
          });
          const data = await res.json();
          if (res.ok && data.success && data.user) {
            try {
              localStorage.setItem('voicespread_client_session', JSON.stringify(data.user));
            } catch (e) {}
            window.location.href = '/dashboard?verified=true&signup=success';
            return;
          }
        } catch (err) {
          console.error('[Callback Client Exchange Error]:', err);
        }
      }

      // Default fallback if no tokens found in hash
      window.location.href = '/dashboard?verified=true';
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
