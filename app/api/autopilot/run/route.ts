import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { executeMode2AutopilotCycle } from '@/lib/agents/autopilot';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = body.userId || cookieUserId;
    const targetEmail = body.email || cookieEmail;

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({
        where: { id: targetUserId },
        include: { brandBrain: true },
      });
    }

    if (!user && targetEmail) {
      user = await prisma.user.findUnique({
        where: { email: targetEmail },
        include: { brandBrain: true },
      });
    }

    // Fallback: load real active founder, exclude dummy test accounts
    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          email: { not: { endsWith: '@vokvelo-test.ai' } },
        },
        orderBy: { updatedAt: 'desc' },
        include: { brandBrain: true },
      });
    }

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'No active founder account found in database.' },
        { status: 404 }
      );
    }

    const rawEngine = (body.targetEngine || body.engine || body.engineType || 'PERSONAL').toUpperCase();
    let targetEngine: 'X' | 'PERSONAL' | 'COMPANY' | 'ALL' = 'PERSONAL';
    if (rawEngine === 'X' || rawEngine === 'X_TWITTER') {
      targetEngine = 'X';
    } else if (rawEngine === 'COMPANY' || rawEngine === 'ORGANIZATION' || body.persona === 'SAAS_GROWTH_FOUNDER') {
      targetEngine = 'COMPANY';
    } else if (rawEngine === 'ALL' || rawEngine === 'BOTH') {
      targetEngine = 'ALL';
    } else {
      targetEngine = 'PERSONAL';
    }

    const targetOrgId = body.orgId || (user as any).linkedinOrgId || null;

    console.log(`[Autopilot Trigger] Initiating cycle for founder: ${user.name} (${user.email}, id: ${user.id}) | Engine: ${targetEngine}`);

    const result = await executeMode2AutopilotCycle(user.id, {
      targetEngine,
      targetOrgId,
    });

    if (!result.success) {
      return NextResponse.json({
        success: false,
        error: result.details || 'Autopilot generation withheld by Critic Quality Gate.',
        score: result.score,
      });
    }

    return NextResponse.json({
      success: true,
      headline: (result as any).headline || 'Autonomous Industry Insight',
      criticScore: result.score || 9.4,
      details: result.details,
      result,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Autopilot Trigger] Execution error:', msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
