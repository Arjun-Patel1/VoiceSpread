import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { publishXPostOrThread } from '@/workers/x-publisher';
import { enqueueJob } from '@/lib/queue-boss';
import {
  calculateScheduledTimestamp,
  normalizeTargetPlatform,
  PublishingDestination,
  ScheduleMode,
} from '@/lib/scheduler';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const body = await req.json().catch(() => ({}));
    const {
      scheduleMode = 'NOW',
      scheduledTime,
      targetDate,
      hourStart = 9,
      hourEnd = 10,
    } = body as {
      destination?: PublishingDestination;
      scheduleMode?: ScheduleMode;
      scheduledTime?: string;
      targetDate?: string;
      hourStart?: number;
      hourEnd?: number;
    };

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { user: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Enforce multi-tenant authorization
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to approve or publish posts.' }, { status: 401 });
    }

    if (post.userId !== cookieUserId) {
      const sessionUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(cookieUserId ? [{ id: cookieUserId }] : []),
            ...(cookieEmail ? [{ email: cookieEmail }] : []),
          ],
        },
      });
      if (!sessionUser || (sessionUser.id !== post.userId && sessionUser.role !== 'SUPER_ADMIN')) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not have permission to publish this post.' }, { status: 403 });
      }
    }

    // Preserve existing post destination if not explicitly overridden in request body
    const existingTargetType = (post as any).linkedinTargetType;
    const defaultDestination: PublishingDestination =
      existingTargetType === 'ORGANIZATION'
        ? 'LINKEDIN_COMPANY'
        : existingTargetType === 'BOTH'
        ? 'BOTH'
        : 'LINKEDIN_PERSONAL';

    const effectiveDestination = (body as any)?.destination || defaultDestination;
    const { targetPlatform, linkedinTargetType } = normalizeTargetPlatform(effectiveDestination);

    const userCfg = (post.user.autopilotConfig as any) || {};
    const timezone = userCfg.timezone || 'Asia/Kolkata';

    // Calculate publication timestamp (Immediate, Exact, or Organic Jitter Window)
    const scheduledTimestamp = calculateScheduledTimestamp({
      mode: scheduleMode,
      exactDateTime: scheduledTime,
      targetDate,
      hourStart,
      hourEnd,
      timezone,
    });

    const isFutureSchedule = scheduleMode !== 'NOW' && scheduledTimestamp.getTime() > Date.now();

    // 1. Future Scheduled Drop (Exact or Organic Jitter)
    if (isFutureSchedule) {
      const updated = await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'APPROVED',
          scheduledAt: scheduledTimestamp,
          targetPlatform,
          linkedinTargetType: linkedinTargetType || (post as any).linkedinTargetType || 'PERSONAL',
        } as any,
      });

      // Calculate delay in seconds for pg-boss
      const delaySeconds = Math.max(0, Math.floor((scheduledTimestamp.getTime() - Date.now()) / 1000));

      await enqueueJob(
        'publish-scheduled-post',
        { postId, targetPlatform },
        { startAfter: delaySeconds, singletonKey: `publish-${postId}` }
      );

      // Record event log
      await prisma.postEventLog.create({
        data: {
          postId,
          userId: post.userId,
          eventType: 'SCHEDULED',
          eventData: {
            scheduledAt: scheduledTimestamp.toISOString(),
            scheduleMode,
            targetPlatform,
            isJittered: scheduleMode === 'ORGANIC_WINDOW',
            window: scheduleMode === 'ORGANIC_WINDOW' ? `${hourStart}:00 - ${hourEnd}:00` : undefined,
          },
        },
      });

      return NextResponse.json({
        success: true,
        scheduled: true,
        scheduledAt: scheduledTimestamp.toISOString(),
        scheduleMode,
        targetPlatform,
        message: scheduleMode === 'ORGANIC_WINDOW'
          ? `✓ Scheduled organically for ${scheduledTimestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (Anti-bot jitter applied).`
          : `✓ Scheduled for ${scheduledTimestamp.toLocaleString()}.`,
        post: updated,
      });
    }

    // 2. Direct Immediate Publication Flow
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'APPROVED',
        scheduledAt: new Date(),
        targetPlatform,
        linkedinTargetType: linkedinTargetType || (post as any).linkedinTargetType || 'PERSONAL',
      } as any,
    });

    const publishResults: { linkedin?: any; x?: any } = {};

    if (targetPlatform === 'LINKEDIN' || targetPlatform === 'BOTH') {
      publishResults.linkedin = await publishApprovedPostToLinkedIn(postId);
    }

    if (targetPlatform === 'X_TWITTER' || targetPlatform === 'BOTH') {
      publishResults.x = await publishXPostOrThread(postId);
    }

    const liOk = publishResults.linkedin ? Boolean(publishResults.linkedin.success) : true;
    const xOk = publishResults.x ? Boolean(publishResults.x.success) : true;
    const hasAnySuccess = Boolean(publishResults.linkedin?.success || publishResults.x?.success);
    const overallSuccess = liOk && xOk;

    const primaryPostUrn = publishResults.linkedin?.postUrn || publishResults.linkedin?.orgPostUrn;
    const repostUrl = primaryPostUrn ? `https://www.linkedin.com/feed/update/${primaryPostUrn}/` : undefined;

    return NextResponse.json({
      success: overallSuccess || hasAnySuccess,
      published: overallSuccess || hasAnySuccess,
      partial: hasAnySuccess && !overallSuccess,
      targetPlatform,
      results: publishResults,
      postUrn: primaryPostUrn,
      orgPostUrn: publishResults.linkedin?.orgPostUrn,
      repostUrl,
      tweetUrl: publishResults.x?.publishedUrl,
      isCompanyRepost: effectiveDestination === 'LINKEDIN_COMPANY',
      error: !overallSuccess ? (publishResults.linkedin?.error || publishResults.x?.error) : undefined,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Post Approve Error]:', err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
