import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSupabaseClient } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/login
 * Authenticates founder via Supabase Auth & PostgreSQL Prisma record,
 * sets persistent session cookies, and returns the founder profile.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !email.trim()) {
      return NextResponse.json({ error: 'Email or username is required.' }, { status: 400 });
    }

    if (!password || !password.trim()) {
      return NextResponse.json(
        { error: 'Password is required to sign in.' },
        { status: 400 }
      );
    }

    const trimmedInput = email.trim().toLowerCase();

    // 1. Locate user in PostgreSQL
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: trimmedInput },
          { username: trimmedInput },
        ],
      },
      include: {
        brandBrain: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: `No account found for "${trimmedInput}". Please create an account on the sign-up page.` },
        { status: 404 }
      );
    }

    if (user.isDeleted) {
      return NextResponse.json(
        { error: 'This account has been deactivated and marked for deletion. Please contact support@voicespread.com if you need to reactivate your workspace.' },
        { status: 403 }
      );
    }

    try {
      const supabase = getSupabaseClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: password.trim(),
      });

      if (authError) {
        console.warn('[Supabase Auth Login Notice]:', authError.message);

        // STRICT EMAIL GATE: Block login if Supabase reports email is unconfirmed
        if (authError.message?.toLowerCase().includes('email not confirmed')) {
          return NextResponse.json(
            {
              error: 'Your email has not been verified yet. Please check your Gmail inbox and click the verification link.',
              needsEmailConfirmation: true,
              email: user.email,
            },
            { status: 403 }
          );
        }

        // Strictly reject invalid credentials with 401
        return NextResponse.json(
          { error: 'Invalid email or password. Please verify your credentials.' },
          { status: 401 }
        );
      }
    } catch (e: any) {
      console.error('[Supabase Auth Login Exception]:', e);
      return NextResponse.json(
        { error: 'Authentication service temporarily unavailable. Please try again.' },
        { status: 500 }
      );
    }

    // 3. Update last active timestamp
    await prisma.user.update({
      where: { id: user.id },
      data: { updatedAt: new Date() },
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome back, ${user.name || 'Founder'}!`,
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

    // 4. Set persistent cookies (30 days) for session continuity across tabs and redirects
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
    console.error('[Login API Error]:', error);
    return NextResponse.json({ error: error.message || 'Login failed.' }, { status: 500 });
  }
}

