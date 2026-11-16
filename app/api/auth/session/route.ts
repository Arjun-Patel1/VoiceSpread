import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { getSupabaseClient } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/session
 * Synchronizes client-side Supabase authentication (from email confirmation links or OAuth)
 * with server-side HTTP cookies and PostgreSQL user records, ensuring 30-day session persistence.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { accessToken, email: candidateEmail } = body;

    let verifiedEmail = candidateEmail ? candidateEmail.trim().toLowerCase() : null;
    let supabaseUserId: string | null = null;

    if (accessToken) {
      const supabase = getSupabaseClient();
      const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);

      if (!authError && authData?.user?.email) {
        verifiedEmail = authData.user.email.toLowerCase();
        supabaseUserId = authData.user.id;
      }
    }

    if (!verifiedEmail) {
      return NextResponse.json(
        { error: 'Valid authenticated session or email token required.' },
        { status: 400 }
      );
    }

    // Locate or link user in PostgreSQL database
    let user = await prisma.user.findUnique({
      where: { email: verifiedEmail },
      include: { brandBrain: true },
    });

    if (!user) {
      // Auto-provision user record if signed up through Supabase Auth
      const defaultUsername = verifiedEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '');
      const fourteenDaysLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

      user = await prisma.user.create({
        data: {
          email: verifiedEmail,
          name: 'Founder',
          username: defaultUsername,
          companyName: 'New Venture',
          companyWebsite: 'https://voicespread-app.vercel.app',
          tier: 'PRO',
          trialEndsAt: fourteenDaysLater,
          role: 'USER',
          onboardingCompleted: true,
          autopilotConfig: {
            enabled: true,
            operatingMode: 'AUTOPILOT',
            approvalMode: 'HIL',
            cadence: 'MON_WED_FRI',
            scheduleTime: '07:00',
            publishTime: '09:30',
            timezone: 'UTC',
            minQualityScore: 8.0,
          },
        },
        include: { brandBrain: true },
      });
    }

    const response = NextResponse.json({
      success: true,
      message: `Session verified for ${user.email}`,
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

    // Set 30-day session cookies for HTTP-level authentication
    const cookieMaxAge = 30 * 24 * 60 * 60; // 30 days
    response.cookies.set('voicespread_session_email', user.email, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    response.cookies.set('voicespread_session_user_id', user.id, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    response.cookies.set('vokvelo_session_email', user.email, {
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

    return response;
  } catch (error: any) {
    console.error('[Session Sync API Error]:', error);
    const safeError = sanitizeDbError(error, 'Failed to synchronize authentication session.');
    return NextResponse.json({ error: safeError }, { status: 500 });
  }
}
