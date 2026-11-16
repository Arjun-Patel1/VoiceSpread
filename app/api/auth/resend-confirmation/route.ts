import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/storage';
import { getAppBaseUrl } from '@/lib/app-url';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/resend-confirmation
 * Triggers Supabase Auth to re-dispatch an email verification token.
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }

    const appBaseUrl = getAppBaseUrl(req);
    const supabase = getSupabaseClient();

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${appBaseUrl}/dashboard?verified=true`,
        },
      });

      if (error) {
        console.warn('[Supabase Auth Resend Warning]:', error.message);
      }
    } catch (e) {
      console.warn('[Supabase Auth Resend Exception]:', e);
    }

    return NextResponse.json({
      success: true,
      message: `Confirmation email re-dispatched to ${email}.`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

