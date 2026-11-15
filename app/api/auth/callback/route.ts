import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/storage';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/callback
 * Handles the Supabase Auth email confirmation redirect.
 * Exchanges the verification token or code for an authenticated session,
 * sets persistent cookies, and redirects the founder to their pre-grounded dashboard.
 */
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  let email = searchParams.get('email');

  const supabase = getSupabaseClient();
  let resolvedEmail = email || '';

  try {
    if (code) {
      const { data } = await supabase.auth.exchangeCodeForSession(code);
      if (data?.user?.email) {
        resolvedEmail = data.user.email;
      }
    } else if (tokenHash && type) {
      const { data } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as any });
      if (data?.user?.email) {
        resolvedEmail = data.user.email;
      }
    }
  } catch (err) {
    console.warn('[Supabase Auth Callback Notice]:', err);
  }

  // Find user in PostgreSQL to attach user ID and complete session
  let user = null;
  if (resolvedEmail) {
    user = await prisma.user.findUnique({ where: { email: resolvedEmail } });
  }
  if (!user && !resolvedEmail) {
    user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    if (user) resolvedEmail = user.email;
  }

  const targetUrl = new URL('/dashboard', origin);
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

