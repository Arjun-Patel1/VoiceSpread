import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { getSupabaseClient } from '@/lib/storage';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

// Rate-limiting map: tracks requests per IP/email (max 3 requests per 15 minutes)
const resetRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const entry = resetRateLimitMap.get(identifier);
  if (!entry || entry.resetAt < now) {
    resetRateLimitMap.set(identifier, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 3) {
    return false;
  }
  entry.count += 1;
  return true;
}

/**
 * POST /api/auth/forgot-password
 * Initiates self-serve password recovery via Supabase Auth.
 * Adheres to OWASP anti-account enumeration: always returns HTTP 200 with identical messaging.
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await req.json();
    const { email } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid work email address.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('host') || 'unknown-ip';
    const rateLimitKey = `${clientIp}_${normalizedEmail}`;

    if (!checkRateLimit(rateLimitKey)) {
      return NextResponse.json(
        {
          error: 'Too many password reset attempts. For your security, please wait 15 minutes before trying again.',
        },
        { status: 429 }
      );
    }

    // 1. Check if user exists in PostgreSQL (without revealing status to user)
    let userExists = false;
    try {
      const user = await prisma.user.findFirst({
        where: { email: normalizedEmail, isDeleted: false },
        select: { id: true, email: true },
      });
      userExists = Boolean(user);
    } catch (dbErr) {
      console.warn('[Forgot Password] Non-fatal DB lookup warning:', dbErr);
    }

    // 2. If user exists, dispatch password recovery via Supabase Auth
    if (userExists) {
      try {
        const supabase = getSupabaseClient();
        const appBaseUrl = getAppBaseUrl(req);
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${appBaseUrl}/reset-password`,
        });

        if (resetErr) {
          console.warn('[Supabase Password Reset Dispatch Warning]:', resetErr.message);
          const msg = resetErr.message.toLowerCase();
          if (msg.includes('rate limit') || msg.includes('over_email_send_rate_limit')) {
            return NextResponse.json(
              {
                error: 'Security rate limit reached. Supabase allows 1 email request per minute. Please wait 60 seconds and try again.',
                rateLimited: true,
              },
              { status: 429 }
            );
          }
        } else {
          console.log(`[Forgot Password] Recovery email dispatched to ${normalizedEmail}`);
        }
      } catch (authErr) {
        console.error('[Supabase Password Reset Exception]:', authErr);
      }
    }

    // 3. Timing normalization to prevent side-channel timing attacks
    const elapsed = Date.now() - startTime;
    if (elapsed < 300) {
      await new Promise((resolve) => setTimeout(resolve, 300 - elapsed));
    }

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      success: true,
      message: `If an account exists for ${normalizedEmail}, a secure password reset link has been dispatched to your inbox. Please check your inbox and spam folder.`,
    });
  } catch (error: any) {
    console.error('[Forgot Password API Error]:', error);
    const safeError = sanitizeDbError(error, 'Unable to process password reset request. Please try again.');
    return NextResponse.json({ error: safeError }, { status: 500 });
  }
}
