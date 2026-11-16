import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptToken } from '@/lib/crypto';
import { getAppBaseUrl } from '@/lib/app-url';

/**
 * LinkedIn OAuth 2.0 Callback Route
 * Exchanges authorization code for access token, encrypts token with AES-256-GCM, and persists to Postgres.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // Contains userId or session state
  const error = searchParams.get('error');

  const appBaseUrl = getAppBaseUrl(req);

  if (error || !code) {
    return NextResponse.redirect(`${appBaseUrl}/onboarding?error=${encodeURIComponent(error || 'missing_code')}`);
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID || '';
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET || '';
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${appBaseUrl}/api/auth/linkedin/callback`;

  // Detect missing/dummy credentials
  const isConfigured =
    Boolean(clientId) &&
    !clientId.startsWith('dummy_') &&
    Boolean(clientSecret) &&
    !clientSecret.startsWith('dummy_');

  if (!isConfigured) {
    return NextResponse.redirect(`${appBaseUrl}/dashboard?auth_modal=api_keys_needed&platform=linkedin`);
  }

  try {
    // 1. Exchange Code for Access Token
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    });

    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenParams.toString(),
    });

    if (!tokenRes.ok) {
      throw new Error(`LinkedIn token exchange failed: ${await tokenRes.text()}`);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    const expiresIn = tokenData.expires_in || 5184000; // ~60 days default

    // 2. Fetch LinkedIn Profile Info (OIDC userinfo)
    const userinfoRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    let memberId = `member_${Date.now()}`;
    let name: string | undefined;
    let email: string | undefined;
    let avatarUrl: string | undefined;

    if (userinfoRes.ok) {
      const userinfo = await userinfoRes.json();
      memberId = userinfo.sub || memberId;
      name = userinfo.name;
      email = userinfo.email;
      avatarUrl = userinfo.picture;
    }

    // 3. Encrypt Token with AES-256-GCM before saving to database
    const encryptedToken = encryptToken(accessToken);
    const expiryDate = new Date(Date.now() + expiresIn * 1000);

    // 4. Resolve Active User from state, session cookies, or email
    let stateUserId: string | undefined;
    let stateEmail: string | undefined;
    if (state) {
      try {
        const decoded = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));
        stateUserId = decoded.userId;
        stateEmail = decoded.email;
      } catch {}
    }

    const sessionUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const sessionEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    let user = null;
    if (stateUserId) {
      user = await prisma.user.findUnique({ where: { id: stateUserId } });
    }
    if (!user && sessionUserId) {
      user = await prisma.user.findUnique({ where: { id: sessionUserId } });
    }
    if (!user && stateEmail) {
      user = await prisma.user.findUnique({ where: { email: stateEmail } });
    }
    if (!user && sessionEmail) {
      user = await prisma.user.findUnique({ where: { email: sessionEmail } });
    }
    if (!user && email) {
      user = await prisma.user.findUnique({ where: { email } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    if (user) {
      // Release memberId from any other existing user record to prevent PostgreSQL Unique constraint collisions
      await prisma.user.updateMany({
        where: {
          linkedinMemberId: memberId,
          id: { not: user.id },
        },
        data: {
          linkedinMemberId: null,
          linkedinAccessToken: null,
          linkedinTokenExpiry: null,
        },
      });

      await prisma.user.update({
        where: { id: user.id },
        data: {
          linkedinMemberId: memberId,
          linkedinAccessToken: encryptedToken,
          linkedinTokenExpiry: expiryDate,
          name: name || user.name,
          avatarUrl: avatarUrl || user.avatarUrl,
        },
      });
    } else {
      // Also ensure memberId is not already taken if creating
      await prisma.user.updateMany({
        where: { linkedinMemberId: memberId },
        data: {
          linkedinMemberId: null,
          linkedinAccessToken: null,
          linkedinTokenExpiry: null,
        },
      });

      user = await prisma.user.create({
        data: {
          email: email || `user_${memberId}@example.com`,
          name: name || 'Founder',
          avatarUrl,
          linkedinMemberId: memberId,
          linkedinAccessToken: encryptedToken,
          linkedinTokenExpiry: expiryDate,
        },
      });
    }

    const redirectTarget = new URL('/dashboard', appBaseUrl);
    redirectTarget.searchParams.set('linkedin', 'connected');
    if (user) {
      redirectTarget.searchParams.set('userId', user.id);
      redirectTarget.searchParams.set('email', user.email);
    }
    const response = NextResponse.redirect(redirectTarget.toString());
    if (user) {
      response.cookies.set('voicespread_session_user_id', user.id, { path: '/', httpOnly: false });
      response.cookies.set('voicespread_session_email', user.email, { path: '/', httpOnly: false });
      response.cookies.set('vokvelo_session_user_id', user.id, { path: '/', httpOnly: false });
      response.cookies.set('vokvelo_session_email', user.email, { path: '/', httpOnly: false });
    }
    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('LinkedIn OAuth Callback error:', errorMsg);
    return NextResponse.redirect(`${appBaseUrl}/onboarding?error=${encodeURIComponent(errorMsg)}`);
  }
}
