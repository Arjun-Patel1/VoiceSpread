import { NextRequest, NextResponse } from 'next/server';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

const EXPIRED_COOKIE_NAMES = [
  'voicespread_session_user_id',
  'voicespread_session_email',
  'voicespread_session_token',
  'vokvelo_session_user_id',
  'vokvelo_session_email',
  'vokvelo_session_token',
  'x_oauth_state',
  'x_oauth_verifier',
  'x_oauth_user_id',
];

function applyExpiredCookies(res: NextResponse) {
  for (const name of EXPIRED_COOKIE_NAMES) {
    res.cookies.set(name, '', {
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });
  }
}

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'Signed out successfully' });
  applyExpiredCookies(response);
  return response;
}

export async function GET(req: NextRequest) {
  const appBaseUrl = getAppBaseUrl(req);
  const response = NextResponse.redirect(new URL('/login?signed_out=1', appBaseUrl).toString());
  applyExpiredCookies(response);
  return response;
}
