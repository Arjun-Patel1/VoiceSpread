import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * POST /api/posts/[postId]/reject
 * Safely discards or rejects a draft post from the Review Queue.
 * Records feedback so the critic learning loop notes the rejection reason.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const body = await req.json().catch(() => ({}));
    const reason = body?.reason || 'User discarded draft in Review Queue';

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Verify session & post ownership
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to discard post.' }, { status: 401 });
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
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not have permission to discard this post.' }, { status: 403 });
      }
    }

    // Mark post status as DISCARDED
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'DISCARDED',
      },
    });

    // Record rejection event in PostEventLog
    try {
      await prisma.postEventLog.create({
        data: {
          postId,
          userId: post.userId,
          eventType: 'REJECTED',
          eventData: { reason },
        },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Draft discarded from review queue.',
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
