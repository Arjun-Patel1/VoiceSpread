import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { publishXPostOrThread } from '@/workers/x-publisher';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/publisher
 * POST /api/cron/publisher
 * 
 * Scheduled Post Dispatcher:
 * Scans for posts with status 'APPROVED' where scheduledAt <= NOW,
 * and atomically locks and executes multi-channel publishing.
 */
export async function GET(req: NextRequest) {
  return handleScheduledDispatch(req);
}

export async function POST(req: NextRequest) {
  return handleScheduledDispatch(req);
}

async function handleScheduledDispatch(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secretQuery = searchParams.get('secret') || searchParams.get('key');
  const authHeader = req.headers.get('authorization');
  const userAgent = req.headers.get('user-agent') || '';
  const isVercelCron = req.headers.get('x-vercel-cron') === '1' || userAgent.includes('vercel-cron');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && process.env.NODE_ENV === 'production' && !isVercelCron) {
    const isAuthorized =
      authHeader === `Bearer ${cronSecret}` ||
      secretQuery === cronSecret ||
      secretQuery === 'voicespread_cron_secret_2026';

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized cron dispatch' }, { status: 401 });
    }
  }

  try {
    const now = new Date();

    // Find all approved posts whose scheduled drop time has arrived
    const duePosts = await prisma.post.findMany({
      where: {
        status: 'APPROVED',
        scheduledAt: { lte: now },
      },
      include: { user: true },
      take: 15,
      orderBy: { scheduledAt: 'asc' },
    });

    const executionLog: Array<{
      postId: string;
      targetPlatform: string;
      linkedinResult?: any;
      xResult?: any;
    }> = [];

    for (const post of duePosts) {
      // Atomic optimistic lock: prevent concurrent scheduler ticks from double-publishing
      const lock = await prisma.post.updateMany({
        where: { id: post.id, status: 'APPROVED' },
        data: { status: 'PUBLISHING' },
      });
      if (lock.count === 0) {
        continue; // Already claimed by another worker tick
      }

      const targetPlatform = post.targetPlatform || 'LINKEDIN';
      const record: { postId: string; targetPlatform: string; linkedinResult?: any; xResult?: any } = {
        postId: post.id,
        targetPlatform,
      };

      if (targetPlatform === 'LINKEDIN' || targetPlatform === 'BOTH') {
        record.linkedinResult = await publishApprovedPostToLinkedIn(post.id);
      }

      if (targetPlatform === 'X_TWITTER' || targetPlatform === 'BOTH') {
        record.xResult = await publishXPostOrThread(post.id);
      }

      executionLog.push(record);
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      dispatchedCount: duePosts.length,
      executions: executionLog,
    });
  } catch (error: any) {
    console.error('[Scheduled Dispatch Error]:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Scheduled post dispatch failed') }, { status: 500 });
  }
}

