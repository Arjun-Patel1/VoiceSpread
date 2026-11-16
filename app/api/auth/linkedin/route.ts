import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encryptToken } from '@/lib/crypto';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/linkedin
 * Initiates the real LinkedIn OAuth 2.0 authorization flow.
 * If API credentials are not yet configured in .env, prompts the user to add them.
 */
export async function GET(req: NextRequest) {
  const appBaseUrl = getAppBaseUrl(req);
  const clientId = process.env.LINKEDIN_CLIENT_ID || '';
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET || '';
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${appBaseUrl}/api/auth/linkedin/callback`;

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
    Boolean(clientSecret) &&
    !clientSecret.startsWith('dummy_');

  // If real API credentials are not configured, redirect to dashboard with clear credentials guidance modal
  if (!isConfigured) {
    const redirectTarget = new URL('/dashboard', appBaseUrl);
    redirectTarget.searchParams.set('auth_modal', 'api_keys_needed');
    redirectTarget.searchParams.set('platform', 'linkedin');
    if (user) {
      redirectTarget.searchParams.set('userId', user.id);
      redirectTarget.searchParams.set('email', user.email);
    }
    return NextResponse.redirect(redirectTarget.toString());
  }

  // Real LinkedIn OAuth flow with permissions required for publishing:
  // - w_member_social: Create, share, and delete posts on Personal LinkedIn Profile
  // - openid, profile, email: Read verified member name, handle, and avatar
  // - w_organization_social, r_organization_social: Publish to Company Pages (requires Community Management API product)
  const includeOrg = url.searchParams.get('org') === 'true' || process.env.LINKEDIN_INCLUDE_ORG_SCOPES === 'true';
  const scopeList = includeOrg
    ? 'openid profile email w_member_social w_organization_social r_organization_social'
    : 'openid profile email w_member_social';
  const scopes = encodeURIComponent(scopeList);
  const statePayload = Buffer.from(JSON.stringify({ userId: user?.id, email: user?.email })).toString('base64');
  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&scope=${scopes}&state=${statePayload}`;

  return NextResponse.redirect(authUrl);
}

/**
 * POST /api/auth/linkedin
 * Disconnects the user's LinkedIn profile.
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

    // Handle explicit disconnect
    if (body.action === 'disconnect') {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          linkedinMemberId: null,
          linkedinAccessToken: null,
          linkedinTokenExpiry: null,
        },
      });

      return NextResponse.json({
        success: true,
        message: 'LinkedIn account disconnected successfully.',
      });
    }

    return NextResponse.json({
      error: 'Please connect your LinkedIn account via the official OAuth button.',
    }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
