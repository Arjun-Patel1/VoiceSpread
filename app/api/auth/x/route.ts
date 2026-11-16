import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { generatePKCEPair } from '@/lib/x-auth';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const appBaseUrl = getAppBaseUrl(req);
    const clientId = process.env.X_CLIENT_ID || '';

    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = userIdQuery || cookieUserId;
    const targetEmail = emailQuery || cookieEmail;

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({ where: { id: targetUserId } });
    }
    if (!user && targetEmail) {
      user = await prisma.user.findUnique({ where: { email: targetEmail } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    const isConfigured =
      Boolean(clientId) &&
      !clientId.startsWith('dummy_') &&
      clientId !== 'mock_client_id';

    // If real API credentials are not configured, redirect to dashboard with clear credentials guidance modal
    if (!isConfigured) {
      const redirectTarget = new URL('/dashboard', appBaseUrl);
      redirectTarget.searchParams.set('auth_modal', 'api_keys_needed');
      redirectTarget.searchParams.set('platform', 'x');
      if (user) {
        redirectTarget.searchParams.set('userId', user.id);
        redirectTarget.searchParams.set('email', user.email);
      }
      return NextResponse.redirect(redirectTarget.toString());
    }

    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    const redirectUri = `${protocol}://${host}/api/auth/x/callback`;

    const { codeVerifier, codeChallenge } = generatePKCEPair();
    const state = crypto.randomBytes(16).toString('hex');

    const authUrl = new URL('https://twitter.com/i/oauth2/authorize');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('client_id', clientId!);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'tweet.read tweet.write users.read offline.access media.write');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('code_challenge', codeChallenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');

    const response = NextResponse.redirect(authUrl.toString());

    // Store state, code_verifier, and target user ID securely in HTTP-only cookies
    response.cookies.set('x_oauth_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 600, path: '/' });
    response.cookies.set('x_oauth_verifier', codeVerifier, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 600, path: '/' });
    if (user?.id) {
      response.cookies.set('x_oauth_user_id', user.id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 600, path: '/' });
    }

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('X OAuth initiation error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * POST /api/auth/x
 * Handles disconnecting 𝕏 (Twitter) account.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = new URL(req.url);
    const targetUserId = body.userId || url.searchParams.get('userId') || req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const targetEmail = body.email || url.searchParams.get('email') || req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({ where: { id: targetUserId } });
    }
    if (!user && targetEmail) {
      user = await prisma.user.findUnique({ where: { email: targetEmail } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (body.action === 'disconnect') {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          xMemberId: null,
          xUsername: null,
          xAccessToken: null,
          xRefreshToken: null,
          xTokenExpiry: null,
          xConnected: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: '𝕏 account disconnected successfully.',
      });
    }

    return NextResponse.json({
      error: 'Please connect your 𝕏 account via the official OAuth button.',
    }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
