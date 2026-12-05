import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml } from '@/lib/telegram';

export interface EngagementCoachCycleResult {
  preDropCount: number;
  liveDropCount: number;
  eveningReactivationCount: number;
  errors: string[];
}

/**
 * Generates a high-signal evening reactivation insight based on the post text and slides.
 */
function draftEveningReactivationInsight(finalText: string, carouselSlides?: any): string {
  const lines = finalText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 20 && !l.startsWith('http') && !l.startsWith('#'));

  const coreInsight = lines[lines.length - 1] || lines[1] || 'Focus on high-leverage execution over consensus.';

  return `Tactical follow-up: If you are implementing this today, the biggest failure mode is trying to do it all in sprint 1. Start with the single highest-friction bottleneck first: "${coreInsight.slice(0, 110)}..."`;
}

/**
 * 1. Dispatches the instant T+0m Live URL Drop + 60-Minute Algorithmic Multiplier prompt.
 * Can be called directly by publishers on HTTP 200, or swept by cron.
 */
export async function dispatchLiveDropCoachPing(
  postId: string,
  explicitPublishedUrl?: string
): Promise<boolean> {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { user: true },
    });

    if (!post || !post.user || !post.user.telegramChatId) {
      return false;
    }

    if (post.coachNotifiedLiveAt) {
      return false; // Already notified
    }

    const liveUrl =
      explicitPublishedUrl ||
      post.xPublishedUrl ||
      (post.linkedinPostUrn
        ? `https://www.linkedin.com/feed/update/${post.linkedinPostUrn}/`
        : null);

    const postHeadline = post.finalText.split('\n')[0]?.slice(0, 80) || 'Your latest post';
    const destination =
      post.targetPlatform === 'X_TWITTER'
        ? '𝕏'
        : post.linkedinTargetType === 'ORGANIZATION'
        ? `LinkedIn (${post.user.companyName || 'Company'})`
        : 'LinkedIn (Personal)';

    const messageText =
      `⚡ <b>Your Post is LIVE on ${escapeHtml(destination)}!</b>\n\n` +
      `<b>Title:</b> <i>"${escapeHtml(postHeadline)}"</i>\n\n` +
      `🎯 <b>The Golden 60-Minute Multiplier:</b>\n` +
      `Platform feeds weight engagement in the <b>first 60 minutes 3.5x higher</b> than subsequent hours. ` +
      `Reply to early comments immediately with a question or actionable insight to trigger the algorithmic distribution loop!\n\n` +
      (liveUrl ? `🔗 <b>Live URL:</b> <a href="${escapeHtml(liveUrl)}">${escapeHtml(liveUrl)}</a>` : '');

    const replyMarkup = liveUrl
      ? {
          inline_keyboard: [
            [{ text: '🚀 View Live Post', url: liveUrl }],
            [{ text: '💬 View in Studio', url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/editor/${post.id}` }],
          ],
        }
      : undefined;

    await tgApi('sendMessage', {
      chat_id: post.user.telegramChatId.toString(),
      text: messageText,
      parse_mode: 'HTML',
      reply_markup: replyMarkup,
      link_preview_options: { is_disabled: false },
    });

    await prisma.post.update({
      where: { id: post.id },
      data: { coachNotifiedLiveAt: new Date() },
    });

    return true;
  } catch (err: any) {
    if (err?.message?.includes('bot was blocked') || err?.message?.includes('403')) {
      console.warn(`[Engagement Coach] User blocked Telegram bot for post ${postId}`);
    } else {
      console.warn(`[Engagement Coach] Live drop ping error for post ${postId}:`, err?.message || err);
    }
    return false;
  }
}

/**
 * 2. Scans for posts scheduled within 10 minutes and sends a warmup engagement alert (T-10m).
 */
async function processPreDropWarmups(now: Date): Promise<{ count: number; errors: string[] }> {
  const tenMinutesFromNow = new Date(now.getTime() + 10 * 60 * 1000);
  const errors: string[] = [];
  let count = 0;

  const dueWarmupPosts = await prisma.post.findMany({
    where: {
      status: { in: ['APPROVED', 'PUBLISHING'] },
      scheduledAt: {
        gt: now,
        lte: tenMinutesFromNow,
      },
      coachNotifiedPreDropAt: null,
      user: {
        telegramChatId: { not: null },
      },
    },
    include: { user: true },
    take: 20,
  });

  for (const post of dueWarmupPosts) {
    if (!post.user.telegramChatId) continue;
    const cfg = (post.user.autopilotConfig as any) || {};
    if (cfg.enabled !== true) continue;

    try {
      const headline = post.finalText.split('\n')[0]?.slice(0, 80) || 'Your scheduled post';
      const scheduledMinutes = Math.max(1, Math.round((new Date(post.scheduledAt!).getTime() - now.getTime()) / 60000));

      const msg =
        `⏳ <b>Pre-Drop Alert: Post Dropping in ~${scheduledMinutes} Minutes!</b>\n\n` +
        `<b>Topic:</b> <i>"${escapeHtml(headline)}"</i>\n\n` +
        `💡 <b>Algorithmic Warmup Tip:</b>\n` +
        `Spend 3 minutes right now commenting on 2–3 peer posts in your industry feed. ` +
        `Warming up your active session score immediately before publication increases your post's initial impression velocity by up to 28%.`;

      await tgApi('sendMessage', {
        chat_id: post.user.telegramChatId.toString(),
        text: msg,
        parse_mode: 'HTML',
      });

      await prisma.post.update({
        where: { id: post.id },
        data: { coachNotifiedPreDropAt: now },
      });

      count++;
    } catch (err: any) {
      errors.push(`Pre-drop ${post.id}: ${err?.message || err}`);
    }
  }

  return { count, errors };
}

/**
 * 3. Scans for posts published ~8 hours ago and delivers an auto-drafted bonus follow-up comment (T+8h).
 */
async function processEveningReactivations(now: Date): Promise<{ count: number; errors: string[] }> {
  const eightHoursAgo = new Date(now.getTime() - 8 * 60 * 60 * 1000);
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const errors: string[] = [];
  let count = 0;

  const dueReactivationPosts = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
      publishedAt: {
        gte: twentyFourHoursAgo,
        lte: eightHoursAgo,
      },
      coachReactivatedEveningAt: null,
      user: {
        telegramChatId: { not: null },
      },
    },
    include: { user: true },
    take: 20,
  });

  for (const post of dueReactivationPosts) {
    if (!post.user.telegramChatId) continue;
    const cfg = (post.user.autopilotConfig as any) || {};
    if (cfg.enabled !== true) continue;

    try {
      const headline = post.finalText.split('\n')[0]?.slice(0, 80) || 'Your post';
      const bonusComment = draftEveningReactivationInsight(post.finalText, post.carouselSlides);
      const liveUrl =
        post.xPublishedUrl ||
        (post.linkedinPostUrn
          ? `https://www.linkedin.com/feed/update/${post.linkedinPostUrn}/`
          : null);

      const msg =
        `💡 <b>Evening Post Reactivation Wave (T+8 Hours)</b>\n\n` +
        `Your post <i>"${escapeHtml(headline)}"</i> has completed its daytime distribution cycle.\n\n` +
        `Reset algorithmic dwell time and reach the evening audience by dropping this auto-drafted insight as a follow-up comment on your thread:\n\n` +
        `<code>${escapeHtml(bonusComment)}</code>\n\n` +
        `<i>Tap the text to copy, then paste it on your live post:</i>`;

      const replyMarkup = liveUrl
        ? {
            inline_keyboard: [
              [{ text: '🚀 Open Post to Drop Comment', url: liveUrl }],
            ],
          }
        : undefined;

      await tgApi('sendMessage', {
        chat_id: post.user.telegramChatId.toString(),
        text: msg,
        parse_mode: 'HTML',
        reply_markup: replyMarkup,
      });

      await prisma.post.update({
        where: { id: post.id },
        data: { coachReactivatedEveningAt: now },
      });

      count++;
    } catch (err: any) {
      errors.push(`Evening reactivation ${post.id}: ${err?.message || err}`);
    }
  }

  return { count, errors };
}

/**
 * Main cycle called every minute by /api/cron/autopilot.
 * Completely stateless, zero dependency on in-memory timers.
 */
export async function runEngagementCoachCycle(): Promise<EngagementCoachCycleResult> {
  const now = new Date();
  const errors: string[] = [];

  // Step 1: Pre-Drop T-10m
  const preDropRes = await processPreDropWarmups(now);
  errors.push(...preDropRes.errors);

  // Step 2: Live Drop T+0m (catch any published posts not yet notified)
  let liveDropCount = 0;
  const unnotifiedLivePosts = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
      coachNotifiedLiveAt: null,
      user: { telegramChatId: { not: null } },
    },
    select: { id: true, user: { select: { autopilotConfig: true } } },
    take: 10,
  });

  for (const p of unnotifiedLivePosts) {
    const cfg = (p.user?.autopilotConfig as any) || {};
    if (cfg.enabled !== true) continue;
    const success = await dispatchLiveDropCoachPing(p.id);
    if (success) liveDropCount++;
  }

  // Step 3: Evening Reactivation T+8h
  const eveningRes = await processEveningReactivations(now);
  errors.push(...eveningRes.errors);

  return {
    preDropCount: preDropRes.count,
    liveDropCount,
    eveningReactivationCount: eveningRes.count,
    errors,
  };
}
