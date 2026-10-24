import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptToken } from '@/lib/crypto';

export const runtime = 'nodejs';

/**
 * LinkedIn OAuth 2.0 Callback Route
 * Exchanges authorization code for access token, encrypts token with AES-256-GCM, and persists to Postgres.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // Contains userId or session state
  const error = searchParams.get('error');

  const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';

  if (error || !code) {
    return NextResponse.redirect(`${appBaseUrl}/onboarding?error=${encodeURIComponent(error || 'missing_code')}`);
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID || '';
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET || '';
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${appBaseUrl}/api/auth/linkedin/callback`;

  // Detect dummy credentials for safe testing/offline development
  const isDummy =
    !clientId ||
    clientId.startsWith('dummy_') ||
    !clientSecret ||
    clientSecret.startsWith('dummy_');

  if (isDummy) {
    // Generate mock credentials and save to default/first user if available
    const mockToken = `AQEDAT_example_linkedin_oauth2_access_token_${Date.now()}`;
    const encryptedToken = encryptToken(mockToken);
    const mockMemberId = `dummy_member_${Date.now()}`;

    const user = await prisma.user.findFirst();
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          linkedinAccessToken: encryptedToken,
          linkedinMemberId: mockMemberId,
          linkedinTokenExpiry: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        },
      });
    }

    return NextResponse.redirect(`${appBaseUrl}/dashboard?linkedin=connected`);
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

    const targetEmail = email || `user_${memberId}@example.com`;

    await prisma.user.upsert({
      where: { linkedinMemberId: memberId },
      update: {
        linkedinAccessToken: encryptedToken,
        linkedinTokenExpiry: expiryDate,
        name: name || undefined,
        avatarUrl: avatarUrl || undefined,
      },
      create: {
        email: targetEmail,
        name: name || 'Founder',
        avatarUrl,
        linkedinMemberId: memberId,
        linkedinAccessToken: encryptedToken,
        linkedinTokenExpiry: expiryDate,
      },
    });

    return NextResponse.redirect(`${appBaseUrl}/dashboard?linkedin=connected`);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('LinkedIn OAuth Callback error:', errorMsg);
    return NextResponse.redirect(`${appBaseUrl}/onboarding?error=${encodeURIComponent(errorMsg)}`);
  }
}
