import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { getValidXAccessToken } from '@/lib/x-auth';
import { uploadMediaToX } from '@/lib/x-media';
import { notifyPublishFailureAlert } from '@/lib/alerts';
import { dispatchLiveDropCoachPing } from './engagement-coach';

export interface XPublishResult {
  success: boolean;
  publishedTweetId?: string;
  publishedUrl?: string;
  threadCount?: number;
  error?: string;
  rateLimitResetSeconds?: number;
}

/**
 * Resolves binary image buffer from remote HTTPS URL, local disk path, or base64 data URI.
 */
async function resolveMediaBuffer(mediaUrl: string): Promise<Buffer> {
  if (mediaUrl.startsWith('http://') || mediaUrl.startsWith('https://')) {
    const res = await fetch(mediaUrl);
    if (!res.ok) throw new Error(`Failed to fetch media from URL (${res.status}): ${mediaUrl}`);
    const arrayBuf = await res.arrayBuffer();
    return Buffer.from(arrayBuf);
  }
  if (mediaUrl.startsWith('data:')) {
    const base64Data = mediaUrl.split(',')[1];
    return Buffer.from(base64Data, 'base64');
  }
  const cleanPath = mediaUrl.replace(/^\/+/, '');
  const candidatePaths = [
    path.isAbsolute(mediaUrl) ? mediaUrl : null,
    path.join(process.cwd(), 'public', cleanPath),
    path.join(/*turbopackIgnore: true*/ process.cwd(), cleanPath),
  ].filter(Boolean) as string[];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  }
  throw new Error(`Local media file not found: ${mediaUrl}`);
}

/**
 * Publishes a single tweet or checkpointed thread to X (Twitter) using X API v2.
 * Idempotently resumes from the last successfully published tweet in case of retries.
 */
export async function publishXPostOrThread(postId: string): Promise<XPublishResult> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { user: true },
  });

  if (!post) {
    throw new Error(`Post ${postId} not found.`);
  }

  // Gracefully handle unconnected X accounts or $0 API balances without throwing errors
  if (!post.user.xConnected || !post.user.xAccessToken) {
    const notice = '𝕏 account not connected. Use 1-Tap "Post on 𝕏 ↗" to drop your post directly via 𝕏 Web with zero API fees.';
    await prisma.post.update({
      where: { id: postId },
      data: {
        errorMessage: notice,
      },
    });
    return {
      success: false,
      error: notice,
    };
  }

  try {
    const accessToken = await getValidXAccessToken(post.userId);
    const isThread = post.xPostType === 'THREAD' && Array.isArray(post.xThreadPosts) && (post.xThreadPosts as any[]).length > 1;

    // Sandbox / Development mock publishing simulation
    const isMock =
      accessToken.includes('mock') ||
      accessToken.includes('dummy') ||
      accessToken.startsWith('x_mock_') ||
      !process.env.X_CLIENT_ID;

    if (isMock) {
      const mockRootId = `mock_tw_${Date.now().toString(36)}`;
      const username = post.user.xUsername || 'founder';
      const publishedUrl = `https://x.com/${username}/status/${mockRootId}`;

      if (isThread) {
        const threadNodes = (post.xThreadPosts as any[]) || [];
        const updatedNodes = threadNodes.map((n, idx) => ({
          ...n,
          status: 'PUBLISHED',
          tweetId: `${mockRootId}_${idx + 1}`,
        }));

        await prisma.post.update({
          where: { id: postId },
          data: {
            xPublishedTweetId: mockRootId,
            xPublishedUrl: publishedUrl,
            xThreadPosts: updatedNodes,
            publishedAt: new Date(),
            status: 'PUBLISHED',
          },
        });

        return {
          success: true,
          publishedTweetId: mockRootId,
          publishedUrl,
          threadCount: updatedNodes.length,
        };
      } else {
        await prisma.post.update({
          where: { id: postId },
          data: {
            xPublishedTweetId: mockRootId,
            xPublishedUrl: publishedUrl,
            publishedAt: new Date(),
            status: 'PUBLISHED',
          },
        });

        return {
          success: true,
          publishedTweetId: mockRootId,
          publishedUrl,
          threadCount: 1,
        };
      }
    }

  // Case 1: Single Atomic Tweet
  if (!isThread) {
    const tweetText = post.xRootTweet || post.finalText.slice(0, 270);
    let mediaIds: string[] | undefined;

    // Upload 16:9 Satori PNG / Obsidian Card if available (with previewImageUrl fallback)
    const mediaTargetUrl = post.xMediaUrl || post.previewImageUrl;
    if (mediaTargetUrl) {
      try {
        const buffer = await resolveMediaBuffer(mediaTargetUrl);
        const mediaId = await uploadMediaToX({
          imageBuffer: buffer,
          altText: 'Verified Production Architecture Teardown - VoiceSpread',
          accessToken,
        });
        if (mediaId) {
          mediaIds = [mediaId];
        }
      } catch (mediaErr) {
        console.warn('[X Publisher] Failed to upload media card, proceeding with text-only:', mediaErr);
      }
    }

    const payload: Record<string, unknown> = {
      text: tweetText,
      ...(mediaIds && mediaIds.length > 0 ? { media: { media_ids: mediaIds } } : {}),
    };

    const res = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text();
      if (res.status === 429) {
        const resetHeader = res.headers.get('x-rate-limit-reset');
        const resetSeconds = resetHeader ? Math.max(0, parseInt(resetHeader) - Math.floor(Date.now() / 1000)) : 60;
        return { success: false, error: 'X_RATE_LIMIT_EXCEEDED', rateLimitResetSeconds: resetSeconds };
      }

      if (res.status === 402) {
        return {
          success: false,
          error: 'X API Error (402): Monthly developer credits depleted on X. Top up at developer.x.com or use 1-click manual tweet.',
        };
      }
      if (res.status === 402) {
        return {
          success: false,
          error: 'X API Error (402): Monthly developer credits depleted on X. Top up at developer.x.com or use 1-click manual tweet.',
        };
      }
      throw new Error(`X API Error (${res.status}): ${errBody}`);
    }

    const result = await res.json();
    const tweetId = result.data?.id;
    const username = post.user.xUsername || 'i';
    const publishedUrl = `https://x.com/${username}/status/${tweetId}`;

    await prisma.post.update({
      where: { id: postId },
      data: {
        xPublishedTweetId: tweetId,
        xPublishedUrl: publishedUrl,
        publishedAt: new Date(),
        status: 'PUBLISHED',
      },
    });

    // Golden 60-Minute Coach: Fire Immediate T+0m Live URL Drop
    await dispatchLiveDropCoachPing(postId, publishedUrl).catch((err) =>
      console.warn('[X Publisher] Engagement Coach T+0m drop error:', err)
    );

    return {
      success: true,
      publishedTweetId: tweetId,
      publishedUrl,
      threadCount: 1,
    };
  }

  // Case 2: Checkpointed Sequential Thread
  const threadNodes = (post.xThreadPosts as any[]) || [];
  let previousTweetId: string | undefined = post.xPublishedTweetId || undefined;

  // Upload 16:9 Satori PNG / Obsidian Card for root tweet if available (with previewImageUrl fallback)
  let threadMediaIds: string[] | undefined;
  const threadMediaTarget = post.xMediaUrl || post.previewImageUrl;
  if (threadMediaTarget) {
    try {
      const buffer = await resolveMediaBuffer(threadMediaTarget);
      const mediaId = await uploadMediaToX({
        imageBuffer: buffer,
        altText: 'Verified Production Architecture Teardown - VoiceSpread',
        accessToken,
      });
      if (mediaId) {
        threadMediaIds = [mediaId];
      }
    } catch (mediaErr) {
      console.warn('[X Publisher] Failed to upload thread root media card, proceeding with text-only:', mediaErr);
    }
  }

  for (let i = 0; i < threadNodes.length; i++) {
    const node = threadNodes[i];

    // If node was already published in a previous attempt, skip it (Idempotent Resume)
    if (node.status === 'PUBLISHED' && node.tweetId) {
      previousTweetId = node.tweetId;
      continue;
    }

    const isRootTweet = i === 0 && !previousTweetId;
    const payload: Record<string, unknown> = {
      text: node.content,
      ...(previousTweetId ? { reply: { in_reply_to_tweet_id: previousTweetId } } : {}),
      ...(isRootTweet && threadMediaIds && threadMediaIds.length > 0 ? { media: { media_ids: threadMediaIds } } : {}),
    };

    const res = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = await res.text();
      node.status = 'FAILED';

      // Checkpoint the failed state into DB before throwing
      await prisma.post.update({
        where: { id: postId },
        data: { xThreadPosts: threadNodes },
      });

      if (res.status === 429) {
        const resetHeader = res.headers.get('x-rate-limit-reset');
        const resetSeconds = resetHeader ? Math.max(0, parseInt(resetHeader) - Math.floor(Date.now() / 1000)) : 60;
        return { success: false, error: 'X_RATE_LIMIT_EXCEEDED', rateLimitResetSeconds: resetSeconds };
      }

      if (res.status === 402) {
        return {
          success: false,
          error: 'X API Error (402): Monthly developer credits depleted on X. Top up at developer.x.com or use 1-click manual tweet.',
        };
      }

      throw new Error(`Thread failed at index ${i}: ${errBody}`);
    }

    const tweetData = await res.json();
    node.tweetId = tweetData.data.id;
    node.status = 'PUBLISHED';
    previousTweetId = tweetData.data.id;

    if (i === 0) {
      post.xPublishedTweetId = tweetData.data.id;
    }

    // Atomic DB Checkpoint per tweet
    await prisma.post.update({
      where: { id: postId },
      data: {
        xThreadPosts: threadNodes,
        xPublishedTweetId: post.xPublishedTweetId,
      },
    });

    // 1-second delay between sequential tweets to respect X timeline indexing
    if (i < threadNodes.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  }

  const rootId = threadNodes[0]?.tweetId;
  const username = post.user.xUsername || 'i';
  const threadUrl = `https://x.com/${username}/status/${rootId}`;

  await prisma.post.update({
    where: { id: postId },
    data: {
      xPublishedTweetId: rootId,
      xPublishedUrl: threadUrl,
      publishedAt: new Date(),
      status: 'PUBLISHED',
    },
  });

  // Golden 60-Minute Coach: Fire Immediate T+0m Live URL Drop
  await dispatchLiveDropCoachPing(postId, threadUrl).catch((err) =>
    console.warn('[X Publisher] Engagement Coach T+0m drop error:', err)
  );

  return {
    success: true,
    publishedTweetId: rootId,
    publishedUrl: threadUrl,
    threadCount: threadNodes.length,
  };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'FAILED',
        errorMessage: errorMsg,
      },
    });

    if (post && post.user) {
      await notifyPublishFailureAlert({
        userId: post.userId,
        postId,
        service: 'X_PUBLISHER',
        error: err,
        headline: post.xRootTweet?.slice(0, 70) || post.finalText?.slice(0, 70),
        userChatId: post.user.telegramChatId || undefined,
      });
    }

    return { success: false, error: errorMsg };
  }
}

/**
 * Rollback & Delete Partial Thread:
 * If a thread fails midway and cannot be completed, this cleans up published tweets
 * to prevent orphaned, broken threads from appearing on the user's public profile.
 */
export async function rollbackPartialXThread(postId: string): Promise<number> {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || !post.xThreadPosts) return 0;

  const accessToken = await getValidXAccessToken(post.userId);
  const threadNodes = (post.xThreadPosts as any[]) || [];
  let deletedCount = 0;

  for (const node of threadNodes) {
    if (node.tweetId && node.status === 'PUBLISHED') {
      try {
        await fetch(`https://api.twitter.com/2/tweets/${node.tweetId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        deletedCount++;
        node.status = 'DELETED';
      } catch (delErr) {
        console.warn(`[X Rollback] Failed to delete tweet ${node.tweetId}:`, delErr);
      }
    }
  }

  await prisma.post.update({
    where: { id: postId },
    data: {
      xThreadPosts: threadNodes,
      xPublishedTweetId: null,
      xPublishedUrl: null,
      status: 'REJECTED',
      rejectionReason: 'ROLLBACK_PARTIAL_THREAD',
    },
  });

  return deletedCount;
}

