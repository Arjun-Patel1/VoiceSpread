import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { deleteFromStorage, extractStoragePath } from '@/lib/storage';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/posts/[postId]
 * Fetches single post record with full drafts, feedback, and audit events.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const { postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            companyName: true,
            tier: true,
          },
        },
        eventLogs: {
          orderBy: { createdAt: 'desc' },
        },
        feedback: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    console.error('[Admin] Error fetching post:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Failed to fetch post') }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/posts/[postId]
 * Purges the post and its associated storage assets (cover PNG & carousel PDF).
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const { postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        previewImageUrl: true,
        publishMediaUrl: true,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // 1. Purge storage files from Supabase Storage
    const storageKeys: string[] = [];
    const previewKey = extractStoragePath(post.previewImageUrl);
    if (previewKey) storageKeys.push(previewKey);
    const publishKey = extractStoragePath(post.publishMediaUrl);
    if (publishKey) storageKeys.push(publishKey);

    if (storageKeys.length > 0) {
      try {
        await deleteFromStorage(storageKeys);
      } catch (storageErr) {
        console.warn('[Admin Post Delete] Storage purge warning:', storageErr);
      }
    }

    // 2. Cascade delete database records in transaction
    await prisma.$transaction(async (tx) => {
      await tx.postFeedback.deleteMany({ where: { postId } });
      await tx.postEventLog.deleteMany({ where: { postId } });
      await tx.trendItem.updateMany({
        where: { usedInPostId: postId },
        data: { usedInPostId: null },
      });
      await tx.post.delete({ where: { id: postId } });
    });

    return NextResponse.json({
      success: true,
      message: `Post ${postId} and its media assets were permanently purged.`,
      purgedFiles: storageKeys,
    });
  } catch (error: any) {
    console.error('[Admin] Error deleting post:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Failed to delete post') }, { status: 500 });
  }
}

