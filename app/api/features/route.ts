import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runFullDraftAndApprovalPipeline } from '@/lib/agents/writer';
import { checkRateLimit } from '@/lib/rate-limiter';

/**
 * Multi-input feature ingestion endpoint:
 * Accepts documents (markdown/text), website links, or chat announcements from founders
 */
export async function POST(req: NextRequest) {
  // 1. IP / Client Rate Limiting (max 10 feature submissions per minute)
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 'anonymous_ip';
  const limit = checkRateLimit(`features-post-${clientIp}`, 10, 0.2); // Refill 1 token every 5s

  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please slow down and retry in ${limit.retryAfterSeconds} seconds.` },
      { status: 429, headers: { 'Retry-After': limit.retryAfterSeconds.toString() } }
    );
  }

  try {
    const { userId, sourceType, title, rawContent, sourceUrl, triggerPostDraft } = await req.json();

    let targetUserId = userId || req.cookies.get('voicespread_session_user_id')?.value;
    if (!targetUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    // 1. Record the feature input
    const feature = await prisma.featureInput.create({
      data: {
        userId: targetUserId,
        sourceType: sourceType || 'DOCUMENT',
        title: title || 'New Feature Announcement',
        rawContent: rawContent || '',
        sourceUrl: sourceUrl || null,
        status: triggerPostDraft ? 'CONVERTED_TO_POST' : 'PROCESSED',
        keyBenefits: ['Enterprise stability', 'High velocity iteration'],
      },
    });

    let draftedPostId: string | undefined;

    // 2. If requested, automatically generate 3 archetypes + 5-slide PDF carousel
    if (triggerPostDraft) {
      draftedPostId = await runFullDraftAndApprovalPipeline({
        userId: targetUserId,
        transcription: `Feature launch announcement: ${title}. ${rawContent}`,
        trendHeadline: `Ship Update: ${title}`,
      });
    }

    return NextResponse.json({
      success: true,
      featureId: feature.id,
      draftedPostId,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET() {
  try {
    const features = await prisma.featureInput.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    });
    return NextResponse.json({ features });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
