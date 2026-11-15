import { NextRequest, NextResponse } from 'next/server';
import { getAdminSecret, isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const isAuth = isAdminAuthorized(req);
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const passcode = body?.passcode?.trim();
    const secret = getAdminSecret();

    if (passcode !== secret) {
      return NextResponse.json(
        { error: 'INVALID_CREDENTIALS', message: 'Invalid admin master passcode.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: 'Admin authorization successful.',
    });

    response.cookies.set('voicespread_admin_key', secret, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: 'SERVER_ERROR', message: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Admin logged out' });
  response.cookies.delete('voicespread_admin_key');
  return response;
}
