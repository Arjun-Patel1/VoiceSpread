import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { publishXPostOrThread } from '@/workers/x-publisher';

/**
 * POST /api/posts/[postId]/retry
 * 1-Click Retry Handler for Failed Posts:
 * Resets status from FAILED to APPROVED/PUBLISHING and immediately dispatches publish workers.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { user: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Verify session & post ownership
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to retry post.' }, { status: 401 });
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
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not have permission to retry this post.' }, { status: 403 });
      }
    }

    // Reset status back to APPROVED so the publisher lock can acquire it
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'APPROVED',
        errorMessage: null,
      },
    });

    const targetPlatform = post.targetPlatform || 'LINKEDIN';
    const results: { linkedin?: any; x?: any } = {};

    if (targetPlatform === 'LINKEDIN' || targetPlatform === 'BOTH') {
      results.linkedin = await publishApprovedPostToLinkedIn(postId);
    }

    if (targetPlatform === 'X_TWITTER' || targetPlatform === 'BOTH') {
      results.x = await publishXPostOrThread(postId);
    }

    return NextResponse.json({
      success: true,
      message: 'Post retry executed successfully',
      results,
    });
  } catch (error: any) {
    console.error('[Post Retry] Failed to retry publish:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Failed to retry publishing post') }, { status: 500 });
  }
}

