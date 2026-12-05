import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { executeMode2AutopilotCycle } from '@/lib/agents/autopilot';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const userId = body.userId || cookieUserId;

    if (!userId) {
      return NextResponse.json({ error: 'UNAUTHORIZED: userId or active session required.' }, { status: 401 });
    }

    const rawEngine = (body.targetEngine || body.engine || body.engineType || 'PERSONAL').toUpperCase();
    let targetEngine: 'X' | 'PERSONAL' | 'COMPANY' | 'ALL' = 'PERSONAL';
    if (rawEngine === 'X' || rawEngine === 'X_TWITTER') {
      targetEngine = 'X';
    } else if (rawEngine === 'COMPANY' || rawEngine === 'ORGANIZATION') {
      targetEngine = 'COMPANY';
    } else if (rawEngine === 'ALL' || rawEngine === 'BOTH') {
      targetEngine = 'ALL';
    } else {
      targetEngine = 'PERSONAL';
    }

    const result = await executeMode2AutopilotCycle(userId, {
      targetEngine,
    });

    return NextResponse.json({
      success: result.success,
      headline: (result as any).headline,
      criticScore: result.score,
      score: result.score,
      postId: result.postId,
      targetEngine,
      result,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Autopilot test run error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

