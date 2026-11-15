import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { deleteUserStorageFolder, deleteFromStorage, extractStoragePath } from '@/lib/storage';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/users/[userId]
 * Fetches a single user with complete details, BrandBrain, posts, and event logs.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const { userId } = await params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        brandBrain: true,
        posts: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        milestones: true,
        featureInputs: true,
        _count: {
          select: {
            posts: true,
            postEvents: true,
            milestones: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error('[Admin] Error fetching user details:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Failed to fetch user details') }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/users/[userId]
 * Cascading safe deletion:
 * 1. Collects and purges all Supabase Storage files (S3 objects) for the user.
 * 2. Executes ACID transaction to delete all database records (Posts, BrandBrain, Events, User).
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const { userId } = await params;

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        posts: {
          select: {
            id: true,
            previewImageUrl: true,
            publishMediaUrl: true,
          },
        },
        brandBrain: {
          select: {
            companyLogoUrl: true,
          },
        },
      },
    });

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 1. Gather all individual media storage keys to delete
    const storageKeysToDelete: string[] = [];

    for (const post of existingUser.posts) {
      const previewKey = extractStoragePath(post.previewImageUrl);
      if (previewKey) storageKeysToDelete.push(previewKey);

      const publishKey = extractStoragePath(post.publishMediaUrl);
      if (publishKey) storageKeysToDelete.push(publishKey);
    }

    const logoKey = extractStoragePath(existingUser.brandBrain?.companyLogoUrl);
    if (logoKey) storageKeysToDelete.push(logoKey);

    // 2. Purge Supabase Storage (both user folder and explicit keys)
    let purgedFilesCount = 0;
    try {
      const folderPurgeResult = await deleteUserStorageFolder(userId);
      purgedFilesCount += folderPurgeResult.deletedCount;

      if (storageKeysToDelete.length > 0) {
        const directPurgeResult = await deleteFromStorage(storageKeysToDelete);
        purgedFilesCount += directPurgeResult.deleted.length;
      }
    } catch (storageErr) {
      console.warn('[Admin Cascade Delete] Non-blocking storage purge warning:', storageErr);
    }

    // 3. PostgreSQL Transaction Cascade Deletion
    const deleteResult = await prisma.$transaction(async (tx) => {
      // Delete post feedback
      const postFeedbackDel = await tx.postFeedback.deleteMany({
        where: { post: { userId } },
      });

      // Delete post event logs
      const eventLogsDel = await tx.postEventLog.deleteMany({
        where: { userId },
      });

      // Delete trends
      const trendsDel = await tx.trendItem.deleteMany({
        where: { userId },
      });

      // Delete posts
      const postsDel = await tx.post.deleteMany({
        where: { userId },
      });

      // Delete milestones
      const milestonesDel = await tx.brandMilestone.deleteMany({
        where: { userId },
      });

      // Delete feature inputs
      const featuresDel = await tx.featureInput.deleteMany({
        where: { userId },
      });

      // Delete system alerts
      const alertsDel = await tx.systemAlert.deleteMany({
        where: { userId },
      });

      // Delete brand brain
      const brainDel = await tx.brandBrain.deleteMany({
        where: { userId },
      });

      // Delete user root
      const userDel = await tx.user.delete({
        where: { id: userId },
      });

      return {
        posts: postsDel.count,
        events: eventLogsDel.count,
        feedbacks: postFeedbackDel.count,
        milestones: milestonesDel.count,
        features: featuresDel.count,
        brandBrain: brainDel.count,
        user: userDel.id,
      };
    });

    return NextResponse.json({
      success: true,
      message: `User ${existingUser.name || existingUser.email} and all associated relational records and ${purgedFilesCount} storage files were permanently purged.`,
      purgedFilesCount,
      databaseDeletions: deleteResult,
    });
  } catch (error: any) {
    console.error('[Admin] Error deleting user:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Failed to delete user') }, { status: 500 });
  }
}

