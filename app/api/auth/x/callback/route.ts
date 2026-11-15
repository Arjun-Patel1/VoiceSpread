import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptToken } from '@/lib/crypto';
import { XTokenResponse } from '@/lib/x-auth';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');

    const storedState = req.cookies.get('x_oauth_state')?.value;
    const codeVerifier = req.cookies.get('x_oauth_verifier')?.value;

    if (!code || !state || !storedState || state !== storedState || !codeVerifier) {
      return NextResponse.json({ error: 'Invalid state or missing code verifier' }, { status: 400 });
    }

    const clientId = process.env.X_CLIENT_ID;
    const clientSecret = process.env.X_CLIENT_SECRET;

    if (!clientId) {
      return NextResponse.json({ error: 'X_CLIENT_ID not configured' }, { status: 500 });
    }

    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    const redirectUri = `${protocol}://${host}/api/auth/x/callback`;

    const basicAuthHeader = clientSecret
      ? `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
      : undefined;

    const tokenParams = new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      client_id: clientId,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    if (basicAuthHeader) {
      headers['Authorization'] = basicAuthHeader;
    }

    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers,
      body: tokenParams.toString(),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      return NextResponse.json({ error: `Token exchange failed: ${err}` }, { status: 500 });
    }

    const tokenData: XTokenResponse = await tokenRes.json();
    const expiryDate = new Date(Date.now() + tokenData.expires_in * 1000);

    // 2. Fetch X User Identity
    const userRes = await fetch('https://api.twitter.com/2/users/me', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    let xMemberId = '';
    let xUsername = '';

    if (userRes.ok) {
      const userData = await userRes.json();
      xMemberId = userData.data?.id || '';
      xUsername = userData.data?.username || '';
    }

    // 3. Link to the Active Authenticated User
    const oauthUserId = req.cookies.get('x_oauth_user_id')?.value;
    const sessionUserId = req.cookies.get('vokvelo_session_user_id')?.value;
    const sessionEmail = req.cookies.get('vokvelo_session_email')?.value;

    let user = null;
    if (oauthUserId) {
      user = await prisma.user.findUnique({ where: { id: oauthUserId } });
    }
    if (!user && sessionUserId) {
      user = await prisma.user.findUnique({ where: { id: sessionUserId } });
    }
    if (!user && sessionEmail) {
      user = await prisma.user.findUnique({ where: { email: sessionEmail } });
    }
    if (!user && xMemberId) {
      user = await prisma.user.findUnique({ where: { xMemberId } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    if (!user) {
      return NextResponse.json({ error: 'No user account found in database' }, { status: 404 });
    }

    if (xMemberId) {
      await prisma.user.updateMany({
        where: {
          xMemberId,
          id: { not: user.id },
        },
        data: {
          xMemberId: null,
          xUsername: null,
          xAccessToken: null,
          xRefreshToken: null,
          xTokenExpiry: null,
          xConnected: false,
        },
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        xMemberId: xMemberId || undefined,
        xUsername: xUsername || undefined,
        xAccessToken: encryptToken(tokenData.access_token),
        ...(tokenData.refresh_token ? { xRefreshToken: encryptToken(tokenData.refresh_token) } : {}),
        xTokenExpiry: expiryDate,
        xConnected: true,
      },
    });

    const redirectTarget = new URL('/dashboard', req.url);
    redirectTarget.searchParams.set('x', 'connected');
    redirectTarget.searchParams.set('userId', user.id);
    redirectTarget.searchParams.set('email', user.email);

    const response = NextResponse.redirect(redirectTarget.toString());
    response.cookies.delete('x_oauth_state');
    response.cookies.delete('x_oauth_verifier');
    response.cookies.delete('x_oauth_user_id');
    response.cookies.set('vokvelo_session_user_id', user.id, { path: '/', httpOnly: false });
    response.cookies.set('vokvelo_session_email', user.email, { path: '/', httpOnly: false });

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('X OAuth callback error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

