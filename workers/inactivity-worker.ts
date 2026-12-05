import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml } from '@/lib/telegram';
import { scrapeHackerNews } from '@/lib/agents/researcher';

export interface InactivityScanResult {
  bottleneckNudgesSent: number;
  proactivePromptsSent: number;
  autonomousExemptCount: number;
  atRiskTenantsIdentified: number;
  errors: string[];
}

/**
 * Searches HackerNews for high-signal debates matching the user's core pillars with strict 3-second timeout.
 * Falls back immediately to the user's proprietary BrandBrain pillars if HN is unavailable.
 */
async function fetchTopicalPromptWithFallback(corePillars: string[], contrarians: string[]): Promise<{
  headline: string;
  source: string;
}> {
  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('HN timeout')), 3000)
    );
    const hnPromise = scrapeHackerNews();
    const items = await Promise.race([hnPromise, timeoutPromise]);

    if (items && items.length > 0) {
      // Find item that contains keywords from core pillars, or take top item
      const matched = items.find((item) =>
        corePillars.some((pillar) =>
          item.headline.toLowerCase().includes(pillar.toLowerCase().slice(0, 5))
        )
      ) || items[0];

      return {
        headline: matched.headline,
        source: 'Trending on Hacker News',
      };
    }
  } catch (err) {
    // Fail-Safe: Fallback to user's proprietary BrandBrain pillar
  }

  const fallbackPillar = corePillars[0] || 'Modern Engineering Architecture';
  const fallbackContrarian = contrarians[0] || 'Why boring infrastructure outcompetes speculative hype';

  return {
    headline: `${fallbackPillar}: ${fallbackContrarian}`,
    source: 'BrandBrain Core Conviction',
  };
}

/**
 * Executes the daily Inactivity & Anti-Churn scan across all active founder accounts.
 *
 * Rules:
 * 1. Human-in-the-Loop Bottleneck: Drafts in PENDING_APPROVAL for >= 3 days get a 1-tap unblock ping.
 * 2. 100% Autonomous Exemption: If autopilot is auto-publishing successfully, zero spam warnings.
 * 3. True Pipeline Silence: >= 7 days with zero posts and zero queue drafts triggers a 20s voice-take prompt.
 */
export async function runInactivityScan(options?: {
  dryRun?: boolean;
  forceUserId?: string;
}): Promise<InactivityScanResult> {
  const now = new Date();
  const errors: string[] = [];
  let bottleneckNudgesSent = 0;
  let proactivePromptsSent = 0;
  let autonomousExemptCount = 0;
  let atRiskTenantsIdentified = 0;

  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const users = await prisma.user.findMany({
    where: {
      isDeleted: false,
      ...(options?.forceUserId ? { id: options.forceUserId } : {}),
      email: { not: { endsWith: '@vokvelo-test.ai' } },
    },
    include: {
      brandBrain: true,
      posts: {
        where: {
          createdAt: { gte: sevenDaysAgo },
        },
        select: { id: true, status: true, createdAt: true, finalText: true },
      },
    },
  });

  for (const user of users) {
    try {
      const cfg = (user.autopilotConfig as any) || {};
      // Strict opt-in: never send automated inactivity nudges or voice prompts to Telegram if autopilot is paused or unconfigured
      if (cfg.enabled !== true || cfg.operatingMode === 'VOICE_TAKES') {
        continue;
      }
      const isAutonomous = cfg.approvalMode === 'AUTONOMOUS';

      // 1. Check for Human-in-the-Loop 3-Day Bottleneck
      const stalePendingDrafts = await prisma.post.findMany({
        where: {
          userId: user.id,
          status: 'PENDING_APPROVAL',
          createdAt: { lte: threeDaysAgo },
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      });

      if (stalePendingDrafts.length > 0 && user.telegramChatId) {
        const staleDraft = stalePendingDrafts[0];
        const draftTitle = staleDraft.finalText.split('\n')[0]?.slice(0, 70) || 'Your pending draft';

        // Check if we already alerted within 48h
        const recentAlert = user.inactivityAlertSentAt && user.inactivityAlertSentAt > new Date(now.getTime() - 48 * 3600 * 1000);

        if (!recentAlert && !options?.dryRun) {
          const msg =
            `⏳ <b>Review Queue Bottleneck (3-Day Alert)</b>\n\n` +
            `Your draft on <i>"${escapeHtml(draftTitle)}"</i> has been waiting in review for over 3 days.\n\n` +
            `Keep your publishing velocity consistent with 1 tap:`;

          await tgApi('sendMessage', {
            chat_id: user.telegramChatId.toString(),
            text: msg,
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: [
                [
                  { text: '👍 Approve & Schedule', callback_data: `ap:${staleDraft.id}` },
                  { text: '✏️ Polish in Studio', url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/editor/${staleDraft.id}` },
                ],
              ],
            },
          });

          await prisma.user.update({
            where: { id: user.id },
            data: { inactivityAlertSentAt: now },
          });

          bottleneckNudgesSent++;
        }
        continue;
      }

      // 2. Scenario: 100% Autonomous Exemption
      const publishedRecently = user.posts.some((p) => p.status === 'PUBLISHED');
      if (isAutonomous && publishedRecently) {
        autonomousExemptCount++;
        continue;
      }

      // 3. Scenario: True Pipeline Silence (>= 7 Days)
      const lastActionDate = user.lastVoiceTakeAt || user.lastEngagementAt || user.createdAt;
      const daysSilent = Math.floor((now.getTime() - new Date(lastActionDate).getTime()) / (24 * 3600 * 1000));

      if (daysSilent >= 7) {
        atRiskTenantsIdentified++;

        // Update inactivity telemetry on user
        await prisma.user.update({
          where: { id: user.id },
          data: { consecutiveInactiveDays: daysSilent },
        });

        // Check if proactive prompt was sent within last 5 days
        const promptSentRecently = user.inactivityAlertSentAt && user.inactivityAlertSentAt > new Date(now.getTime() - 5 * 24 * 3600 * 1000);

        if (!promptSentRecently && user.telegramChatId && !options?.dryRun) {
          const pillars = user.brandBrain?.corePillars || ['Startup Execution'];
          const contrarians = user.brandBrain?.contrarianBeliefs || [];
          const topic = await fetchTopicalPromptWithFallback(pillars, contrarians);

          const firstName = (user.name || 'Founder').split(' ')[0];
          const promptMsg =
            `🎙️ <b>Quick 20-Second Voice Take for ${escapeHtml(firstName)}?</b>\n\n` +
            `Noticed this topic sparking debate today (${escapeHtml(topic.source)}):\n` +
            `<i>"${escapeHtml(topic.headline)}"</i>\n\n` +
            `How does your team approach this at <b>${escapeHtml(user.companyName || 'your company')}</b>?\n\n` +
            `👉 <b>Tap record and reply with audio</b>, and VoiceSpread will ghostwrite your complete post & 5-slide carousel in 45 seconds!`;

          await tgApi('sendMessage', {
            chat_id: user.telegramChatId.toString(),
            text: promptMsg,
            parse_mode: 'HTML',
          });

          await prisma.user.update({
            where: { id: user.id },
            data: {
              inactivityAlertSentAt: now,
            },
          });

          proactivePromptsSent++;
        }
      } else {
        // Reset inactive days counter if recent activity occurred
        if (user.consecutiveInactiveDays > 0) {
          await prisma.user.update({
            where: { id: user.id },
            data: { consecutiveInactiveDays: 0 },
          });
        }
      }
    } catch (userErr: any) {
      errors.push(`Inactivity scan user ${user.id}: ${userErr?.message || userErr}`);
    }
  }

  return {
    bottleneckNudgesSent,
    proactivePromptsSent,
    autonomousExemptCount,
    atRiskTenantsIdentified,
    errors,
  };
}
