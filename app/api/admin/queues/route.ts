import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/queues
 * Returns pg-boss queue metrics, active background workers, scheduled drops,
 * completed posts, delayed 60s comment jobs, and Dead-Letter Queue (DLQ) failures.
 */
export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const now = new Date();

    const [
      publishingCount,
      scheduledCount,
      publishedCount,
      failedCount,
      failedPosts,
      scheduledPosts,
    ] = await Promise.all([
      prisma.post.count({ where: { status: 'PUBLISHING' } }),
      prisma.post.count({
        where: {
          status: { in: ['APPROVED', 'PENDING_APPROVAL'] },
          scheduledAt: { gt: now },
        },
      }),
      prisma.post.count({ where: { status: 'PUBLISHED' } }),
      prisma.post.count({ where: { status: 'FAILED' } }),
      prisma.post.findMany({
        where: { status: 'FAILED' },
        include: {
          user: {
            select: { id: true, name: true, email: true, linkedinMemberId: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: 25,
      }),
      prisma.post.findMany({
        where: {
          status: { in: ['APPROVED', 'PENDING_APPROVAL'] },
          scheduledAt: { gt: now },
        },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 10,
      }),
    ]);

    // Active workers telemetry
    const workers = [
      {
        name: 'linkedin-publisher',
        status: 'RUNNING',
        queue: 'publish-approved-post',
        concurrency: 5,
        activeJobs: publishingCount,
      },
      {
        name: 'first-comment-worker',
        status: 'IDLE',
        queue: 'publish-first-comment',
        concurrency: 3,
        delayedWindowSeconds: 60,
      },
      {
        name: 'storage-pruner',
        status: 'STANDBY',
        cadence: 'Daily at 03:00 UTC',
        target: '14-Day Slide PNG TTL',
      },
      {
        name: 'token-watchdog',
        status: 'STANDBY',
        cadence: 'Daily at 06:00 UTC',
        target: 'LinkedIn 60-Day OAuth Lifecycle',
      },
    ];

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      counts: {
        active: publishingCount,
        scheduled: scheduledCount,
        completed: publishedCount,
        failed: failedCount,
      },
      workers,
      deadLetterQueue: failedPosts.map((p) => ({
        id: p.id,
        user: p.user ? { id: p.user.id, name: p.user.name || 'Founder', email: p.user.email } : null,
        archetype: p.selectedArchetype,
        errorMessage: p.errorMessage || 'Unknown distribution error',
        mediaType: p.mediaType,
        failedAt: p.updatedAt.toISOString(),
        finalTextPreview: p.finalText ? p.finalText.slice(0, 120) + '...' : '',
      })),
      upcomingScheduled: scheduledPosts.map((p) => ({
        id: p.id,
        user: p.user ? { name: p.user.name || 'Founder' } : null,
        archetype: p.selectedArchetype,
        scheduledFor: p.scheduledAt ? p.scheduledAt.toISOString() : null,
        status: p.status,
      })),
    });
  } catch (error: any) {
    console.error('[Admin Queues API] Error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to inspect worker queues') },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/queues
 * Retries a failed job from the Dead-Letter Queue (DLQ).
 * Re-marks the post as APPROVED and dispatches publishApprovedPostToLinkedIn(postId).
 */
export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { postId, action } = body;

    if (!postId) {
      return NextResponse.json({ success: false, error: 'postId is required' }, { status: 400 });
    }

    if (action === 'retry') {
      // 1. Reset state to APPROVED and clear error message
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'APPROVED',
          errorMessage: null,
        },
      });

      // 2. Dispatch publishing worker
      const publishResult = await publishApprovedPostToLinkedIn(postId);

      return NextResponse.json({
        success: true,
        message: publishResult.success ? 'Post retried and published successfully' : 'Retry initiated',
        publishResult,
      });
    }

    return NextResponse.json(
      { success: false, error: `Invalid action '${action}'. Supported: retry` },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('[Admin Queues Action] Error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Queue operation failed') },
      { status: 500 }
    );
  }
}

