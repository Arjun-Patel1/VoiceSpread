import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/reset-password
 * Completes session synchronization after Supabase Auth successfully updates the founder password.
 * Issues persistent 30-day session cookies and returns profile identity for client-side storage.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, userId } = body;

    if (!email && !userId) {
      return NextResponse.json(
        { error: 'Email or User ID is required to synchronize session.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(userId ? [{ id: userId }] : []),
          ...(email ? [{ email: email.trim().toLowerCase() }] : []),
        ],
        isDeleted: false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        companyName: true,
        companyWebsite: true,
        tier: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Account record not found.' },
        { status: 404 }
      );
    }

    // Update timestamp
    try {
      await prisma.user.update({
        where: { id: user.id },
        data: { updatedAt: new Date() },
      });
    } catch (updateErr) {
      console.warn('[Reset Password Sync] Non-critical user update notice:', updateErr);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Password updated and workspace session established.',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        companyName: user.companyName,
        companyWebsite: user.companyWebsite,
        tier: user.tier,
      },
    });

    // Set 30-day persistent session cookies
    const cookieMaxAge = 30 * 24 * 60 * 60; // 30 days
    const cookieOptions = {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax' as const,
      secure: process.env.NODE_ENV === 'production',
    };

    response.cookies.set('voicespread_session_email', user.email, cookieOptions);
    response.cookies.set('voicespread_session_user_id', user.id, cookieOptions);
    response.cookies.set('vokvelo_session_email', user.email, cookieOptions);
    response.cookies.set('vokvelo_session_user_id', user.id, cookieOptions);

    return response;
  } catch (error: any) {
    console.error('[Reset Password API Sync Error]:', error);
    const safeError = sanitizeDbError(error, 'Failed to finalize session after password reset.');
    return NextResponse.json({ error: safeError }, { status: 500 });
  }
}
