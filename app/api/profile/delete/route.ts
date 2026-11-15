import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { deleteUserStorageFolder, deleteFromStorage, extractStoragePath } from '@/lib/storage';

/**
 * DELETE /api/profile/delete
 * POST /api/profile/delete
 * 
 * User-Facing Cascading Data Deletion (GDPR "Right to be Forgotten" & CCPA Compliance)
 * Completely wipes all personal data, brand voice guidelines, posts, and cloud storage files.
 */
async function executeUserCascadingDeletion(targetUserId: string) {
  const existingUser = await prisma.user.findUnique({
    where: { id: targetUserId },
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
    return { success: false, error: 'User profile not found', status: 404 };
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
    const folderPurgeResult = await deleteUserStorageFolder(targetUserId);
    purgedFilesCount += folderPurgeResult.deletedCount;

    if (storageKeysToDelete.length > 0) {
      const directPurgeResult = await deleteFromStorage(storageKeysToDelete);
      purgedFilesCount += directPurgeResult.deleted.length;
    }
  } catch (storageErr) {
    console.warn('[User Cascade Delete] Storage purge non-blocking error:', storageErr);
  }

  // 3. PostgreSQL ACID Transaction Cascade Deletion across 9 tables
  const deleteResult = await prisma.$transaction(async (tx) => {
    const postFeedbackDel = await tx.postFeedback.deleteMany({
      where: { post: { userId: targetUserId } },
    });

    const eventLogsDel = await tx.postEventLog.deleteMany({
      where: { userId: targetUserId },
    });

    const trendsDel = await tx.trendItem.deleteMany({
      where: { userId: targetUserId },
    });

    const postsDel = await tx.post.deleteMany({
      where: { userId: targetUserId },
    });

    const milestonesDel = await tx.brandMilestone.deleteMany({
      where: { userId: targetUserId },
    });

    const featuresDel = await tx.featureInput.deleteMany({
      where: { userId: targetUserId },
    });

    const alertsDel = await tx.systemAlert.deleteMany({
      where: { userId: targetUserId },
    });

    const brainDel = await tx.brandBrain.deleteMany({
      where: { userId: targetUserId },
    });

    const userDel = await tx.user.delete({
      where: { id: targetUserId },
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

  return {
    success: true,
    message: `Account ${existingUser.name || existingUser.email} and all ${purgedFilesCount} media assets were permanently purged.`,
    purgedFilesCount,
    databaseDeletions: deleteResult,
  };
}

export async function DELETE(req: NextRequest) {
  try {
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    if (!cookieUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to delete account.' }, { status: 401 });
    }

    const sessionUser = await prisma.user.findUnique({ where: { id: cookieUserId } });
    if (!sessionUser) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Active user session not found.' }, { status: 401 });
    }

    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const targetUserId = userIdQuery || cookieUserId;

    if (targetUserId !== sessionUser.id && sessionUser.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You cannot delete another user account.' }, { status: 403 });
    }

    const result = await executeUserCascadingDeletion(targetUserId);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[User Cascade Delete] Error:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Account deletion request failed') }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    if (!cookieUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to delete account.' }, { status: 401 });
    }

    const sessionUser = await prisma.user.findUnique({ where: { id: cookieUserId } });
    if (!sessionUser) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Active user session not found.' }, { status: 401 });
    }

    let targetUserId: string = cookieUserId;
    try {
      const body = await req.json();
      if (body.userId) targetUserId = body.userId;
    } catch {
      // no body, default to cookieUserId
    }

    if (targetUserId !== sessionUser.id && sessionUser.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You cannot delete another user account.' }, { status: 403 });
    }

    const result = await executeUserCascadingDeletion(targetUserId);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[User Cascade Delete] Error:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Account deletion request failed') }, { status: 500 });
  }
}

