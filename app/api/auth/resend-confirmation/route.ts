import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { getSupabaseClient } from '@/lib/storage';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/resend-confirmation
 * Triggers Supabase Auth to re-dispatch an email verification token.
 * Validates whether the account is already verified or rate-limited to avoid silent delivery failures.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const appBaseUrl = getAppBaseUrl(req);

    // 1. Inspect Supabase auth.users table directly to check confirmation status
    try {
      const authUsers: Array<{ id: string; email: string; email_confirmed_at: Date | null }> =
        await prisma.$queryRawUnsafe(
          'SELECT id, email, email_confirmed_at FROM auth.users WHERE LOWER(email) = LOWER($1) LIMIT 1',
          cleanEmail
        );

      if (authUsers.length > 0) {
        const authUser = authUsers[0];
        if (authUser.email_confirmed_at) {
          return NextResponse.json({
            success: true,
            alreadyConfirmed: true,
            email: cleanEmail,
            message: `This email address (${cleanEmail}) is already confirmed and verified! You can log in directly, or use Forgot Password to reset your credentials.`,
          });
        }
      }
    } catch (dbCheckErr) {
      console.warn('[Resend Confirmation] Non-blocking DB check note:', dbCheckErr);
    }

    // 2. Dispatch verification resend via Supabase Auth
    const supabase = getSupabaseClient();
    const callbackUrl = `${appBaseUrl}/api/auth/callback?email=${encodeURIComponent(cleanEmail)}&next=/dashboard?verified=true`;

    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
      options: {
        emailRedirectTo: callbackUrl,
      },
    });

    if (resendError) {
      console.warn('[Supabase Auth Resend Warning]:', resendError.message, resendError.status);
      const msg = resendError.message.toLowerCase();

      if (msg.includes('rate limit') || msg.includes('over_email_send_rate_limit')) {
        return NextResponse.json(
          {
            error: 'Security rate limit reached. Please wait 60 seconds before requesting another verification email.',
            rateLimited: true,
          },
          { status: 429 }
        );
      }

      if (msg.includes('already confirmed') || msg.includes('already verified')) {
        return NextResponse.json({
          success: true,
          alreadyConfirmed: true,
          email: cleanEmail,
          message: `This email address (${cleanEmail}) is already confirmed! Please log in with your password.`,
        });
      }

      return NextResponse.json(
        { error: resendError.message || 'Unable to resend confirmation email. Please try again shortly.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      email: cleanEmail,
      message: `Verification email dispatched to ${cleanEmail}. Please check your Gmail inbox (and spam/promotions folder).`,
    });
  } catch (err: any) {
    console.error('[Resend Confirmation Error]:', err);
    const safeError = sanitizeDbError(err, 'Failed to re-dispatch confirmation email.');
    return NextResponse.json({ error: safeError }, { status: 500 });
  }
}
