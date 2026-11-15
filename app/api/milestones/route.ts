import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limiter';

/**
 * Company Milestones & Anniversaries API
 */
export async function POST(req: NextRequest) {
  // 1. IP / Client Rate Limiting
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 'anonymous_ip';
  const limit = checkRateLimit(`milestones-post-${clientIp}`, 15, 0.5);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many milestone submissions. Please retry in ${limit.retryAfterSeconds} seconds.` },
      { status: 429, headers: { 'Retry-After': limit.retryAfterSeconds.toString() } }
    );
  }

  try {
    const { userId, title, eventType, date, description, postPrompt } = await req.json();

    let targetUserId = userId || req.cookies.get('voicespread_session_user_id')?.value;
    if (!targetUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const milestone = await prisma.brandMilestone.create({
      data: {
        userId: targetUserId,
        title: title || 'Company Milestone',
        eventType: eventType || 'FOUNDING_DATE',
        date: new Date(date || Date.now()),
        description: description || null,
        postPrompt: postPrompt || null,
      },
    });

    return NextResponse.json({ success: true, milestone });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET() {
  try {
    const milestones = await prisma.brandMilestone.findMany({
      take: 50,
      orderBy: { date: 'asc' },
      include: { user: { select: { name: true, email: true } } },
    });
    return NextResponse.json({ milestones });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
