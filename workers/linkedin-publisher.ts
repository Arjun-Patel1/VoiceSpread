import { prisma } from '@/lib/prisma';
import { decryptToken } from '@/lib/crypto';
import { enqueueJob } from '@/lib/queue-boss';

export interface LinkedInPublishResult {
  success: boolean;
  postUrn?: string;
  commentUrn?: string;
  error?: string;
}

/**
 * Publishes an approved post to LinkedIn REST API:
 * 1. Checks atomic APPROVED -> PUBLISHING lock
 * 2. Uploads binary media (PDF Carousel via /rest/documents or Image via /rest/images)
 *    CRITICAL: Never sends Bearer token on pre-signed PUT URLs!
 * 3. Creates the post via /rest/posts
 * 4. Schedules 60-second delayed First Comment via pg-boss
 */
export async function publishApprovedPostToLinkedIn(postId: string): Promise<LinkedInPublishResult> {
  // 1. Atomic state transition to prevent double publishing
  const lock = await prisma.post.updateMany({
    where: {
      id: postId,
      status: 'APPROVED',
    },
    data: {
      status: 'PUBLISHING',
    },
  });

  if (lock.count !== 1) {
    return {
      success: false,
      error: 'Conflict or post already published/not approved.',
    };
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { user: true },
  });

  if (!post || !post.user.linkedinAccessToken) {
    await prisma.post.update({
      where: { id: postId },
      data: { status: 'FAILED', errorMessage: 'Missing LinkedIn Access Token' },
    });
    return { success: false, error: 'User has no LinkedIn Access Token linked.' };
  }

  const accessToken = decryptToken(post.user.linkedinAccessToken);
  const authorUrn = `urn:li:person:${post.user.linkedinMemberId || 'dummy_member'}`;

  // Check for dummy credentials for safe testing/offline development
  const isDummy =
    accessToken.includes('dummy') ||
    accessToken.startsWith('AQEDAT_example') ||
    post.user.linkedinAccessToken.includes('dummy');

  if (isDummy) {
    const mockPostUrn = `urn:li:share:dummy_${Date.now()}`;
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        linkedinPostUrn: mockPostUrn,
      },
    });

    // Schedule 60-second delayed First Comment
    if (post.firstCommentText) {
      await enqueueJob(
        'publish-first-comment',
        { postId, postUrn: mockPostUrn, commentText: post.firstCommentText },
        { startAfter: 60, singletonKey: `comment-${postId}` }
      );
    }

    return { success: true, postUrn: mockPostUrn };
  }

  try {
    let documentUrn: string | undefined;

    // 2. Binary Media Upload (if Carousel PDF is present)
    if (post.publishMediaUrl && post.mediaType === 'CAROUSEL_PDF') {
      // Step A: Initialize upload
      const initRes = await fetch('https://api.linkedin.com/rest/documents?action=initializeUpload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'LinkedIn-Version': '202604',
          'X-Restli-Protocol-Version': '2.0.0',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          initializeUploadRequest: { owner: authorUrn },
        }),
      });

      if (!initRes.ok) {
        throw new Error(`LinkedIn initializeUpload failed: ${await initRes.text()}`);
      }

      const initData = await initRes.json();
      const uploadUrl = initData.value.uploadUrl;
      documentUrn = initData.value.document;

      // Step B: Fetch PDF buffer and upload to pre-signed URL
      // RULE: NEVER send Authorization Bearer header to the pre-signed S3/Azure PUT URL!
      const pdfBuffer = await fetch(post.publishMediaUrl).then((r) => r.arrayBuffer());
      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/pdf',
        },
        body: pdfBuffer,
      });

      if (!putRes.ok) {
        throw new Error(`Pre-signed PUT upload failed (${putRes.status}): ${await putRes.text()}`);
      }
    }

    // 3. Create LinkedIn Post via /rest/posts
    const postPayload = {
      author: authorUrn,
      commentary: post.finalText,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      content: documentUrn
        ? {
            media: {
              id: documentUrn,
              title: 'Swipe to read →',
            },
          }
        : undefined,
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    };

    const createPostRes = await fetch('https://api.linkedin.com/rest/posts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'LinkedIn-Version': '202604',
        'X-Restli-Protocol-Version': '2.0.0',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postPayload),
    });

    if (!createPostRes.ok) {
      throw new Error(`LinkedIn /rest/posts failed: ${await createPostRes.text()}`);
    }

    const postUrn = createPostRes.headers.get('x-restli-id') || `urn:li:share:${Date.now()}`;

    // Update Post status in database
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        linkedinPostUrn: postUrn,
      },
    });

    // 4. Schedule 60-Second Delayed First Comment
    if (post.firstCommentText) {
      await enqueueJob(
        'publish-first-comment',
        { postId, postUrn, commentText: post.firstCommentText },
        { startAfter: 60, singletonKey: `comment-${postId}` }
      );
    }

    return { success: true, postUrn };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'FAILED',
        errorMessage: errorMsg,
      },
    });
    return { success: false, error: errorMsg };
  }
}
