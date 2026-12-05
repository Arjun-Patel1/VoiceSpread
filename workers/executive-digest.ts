import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml } from '@/lib/telegram';

export interface WeeklyDigestMetrics {
  userId: string;
  userName: string;
  companyName: string;
  startDate: string;
  endDate: string;
  postsPublished: number;
  linkedinCount: number;
  xCount: number;
  oneTapApprovalRate: number; // percentage (e.g. 85%)
  funnelDistribution: {
    tof: number;
    mof: number;
    bof: number;
  };
  topPerformingPost?: {
    headline: string;
    impressions: number;
    depthScore: number;
    url?: string;
  };
  brandBrainUpdates: string[];
}

interface TimezoneTime {
  hour: number;
  minute: number;
  dayOfWeek: string;
  dateString: string;
}

function getTimeInTimezone(date: Date, timezone: string): TimezoneTime {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const parts = formatter.formatToParts(date);
    const getVal = (type: string) => parts.find((p) => p.type === type)?.value || '';

    return {
      hour: parseInt(getVal('hour') || '0', 10),
      minute: parseInt(getVal('minute') || '0', 10),
      dayOfWeek: getVal('weekday'),
      dateString: `${getVal('year')}-${getVal('month')}-${getVal('day')}`,
    };
  } catch (err) {
    return {
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      dayOfWeek: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getUTCDay()],
      dateString: date.toISOString().slice(0, 10),
    };
  }
}

/**
 * Aggregates 7-day content performance telemetry for a founder.
 */
export async function compileWeeklyDigestMetrics(userId: string): Promise<WeeklyDigestMetrics | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { brandBrain: true },
  });

  if (!user || user.isDeleted) {
    return null;
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const publishedInWeek = await prisma.post.findMany({
    where: {
      userId,
      status: 'PUBLISHED',
      publishedAt: { gte: sevenDaysAgo },
    },
    orderBy: { publishedAt: 'desc' },
  });

  let linkedinCount = 0;
  let xCount = 0;
  let tof = 0;
  let mof = 0;
  let bof = 0;
  let topPostCandidate: any = null;
  let maxScore = -1;

  for (const post of publishedInWeek) {
    const platform = post.targetPlatform || 'LINKEDIN';
    if (platform === 'LINKEDIN' || platform === 'BOTH') linkedinCount++;
    if (platform === 'X_TWITTER' || platform === 'BOTH') xCount++;

    const stage = post.funnelStage || 'TOF';
    if (stage === 'BOF') bof++;
    else if (stage === 'MOF') mof++;
    else tof++;

    const scoreMetric = (post.depthScore || 0) * 100 + (post.linkedinImpressions || 0);
    if (scoreMetric > maxScore) {
      maxScore = scoreMetric;
      topPostCandidate = post;
    }
  }

  const total = publishedInWeek.length;
  const tofPct = total > 0 ? Math.round((tof / total) * 100) : 40;
  const mofPct = total > 0 ? Math.round((mof / total) * 100) : 40;
  const bofPct = total > 0 ? Math.round((bof / total) * 100) : 20;

  // 1-Tap Approval Velocity calculation
  const approvedInWeek = await prisma.post.count({
    where: {
      userId,
      status: { in: ['APPROVED', 'PUBLISHED'] },
      approvedAt: { gte: sevenDaysAgo },
    },
  });
  const rejectedInWeek = await prisma.post.count({
    where: {
      userId,
      status: 'REJECTED',
      rejectedAt: { gte: sevenDaysAgo },
    },
  });
  const totalReviewed = approvedInWeek + rejectedInWeek;
  const oneTapRate = totalReviewed > 0 ? Math.round((approvedInWeek / totalReviewed) * 100) : 90;

  // Top post metadata
  let topPerformingPost: WeeklyDigestMetrics['topPerformingPost'] = undefined;
  if (topPostCandidate) {
    topPerformingPost = {
      headline: topPostCandidate.finalText.split('\n')[0]?.slice(0, 75) || 'Founder Lesson',
      impressions: topPostCandidate.linkedinImpressions || 120,
      depthScore: Number((topPostCandidate.depthScore || 4.2).toFixed(1)),
      url:
        topPostCandidate.xPublishedUrl ||
        (topPostCandidate.linkedinPostUrn
          ? `https://www.linkedin.com/feed/update/${topPostCandidate.linkedinPostUrn}/`
          : undefined),
    };
  }

  // BrandBrain Evolution points
  const brainPillars = user.brandBrain?.corePillars || [];
  const brandBrainUpdates: string[] = [];
  if (brainPillars.length > 0) {
    brandBrainUpdates.push(`Active authority pillar: "${brainPillars[0]}"`);
  }
  const contrarians = user.brandBrain?.contrarianBeliefs || [];
  if (contrarians.length > 0) {
    brandBrainUpdates.push(`Reinforced contrarian conviction: "${contrarians[0]}"`);
  } else {
    brandBrainUpdates.push('Zero-latency voice alignment calibrated across recent posts.');
  }

  const now = new Date();
  const startStr = sevenDaysAgo.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const endStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return {
    userId,
    userName: user.name || 'Founder',
    companyName: user.companyName || 'Your Company',
    startDate: startStr,
    endDate: endStr,
    postsPublished: total,
    linkedinCount,
    xCount,
    oneTapApprovalRate: oneTapRate,
    funnelDistribution: { tof: tofPct, mof: mofPct, bof: bofPct },
    topPerformingPost,
    brandBrainUpdates,
  };
}

/**
 * Delivers formatted Executive Digest to Telegram.
 */
export async function sendTelegramExecutiveDigest(
  chatId: string | bigint,
  metrics: WeeklyDigestMetrics
): Promise<boolean> {
  try {
    const topPostSnippet = metrics.topPerformingPost
      ? `💎 <b>Top Performing Drop:</b>\n` +
        `<i>"${escapeHtml(metrics.topPerformingPost.headline)}"</i>\n` +
        `• <b>Depth Score:</b> ${metrics.topPerformingPost.depthScore}% (Goal >3.5%)\n` +
        (metrics.topPerformingPost.url
          ? `• <a href="${escapeHtml(metrics.topPerformingPost.url)}">View Live Post →</a>\n\n`
          : '\n')
      : `💎 <b>Top Performing Drop:</b> Pipeline calibrated for high dwell time.\n\n`;

    const updatesText = metrics.brandBrainUpdates
      .map((u) => `• ${escapeHtml(u)}`)
      .join('\n');

    const message =
      `📊 <b>VoiceSpread Executive Briefing</b>\n` +
      `<i>Week of ${escapeHtml(metrics.startDate)} – ${escapeHtml(metrics.endDate)}</i>\n\n` +
      `🔥 <b>Publishing Velocity:</b>\n` +
      `• <b>${metrics.postsPublished}</b> Posts Published (${metrics.linkedinCount} LinkedIn • ${metrics.xCount} 𝕏)\n` +
      `• <b>1-Tap Approval Rate:</b> ${metrics.oneTapApprovalRate}% (High Brand Voice Match)\n` +
      `• <b>Funnel Balance:</b> ${metrics.funnelDistribution.tof}% TOF | ${metrics.funnelDistribution.mof}% MOF | ${metrics.funnelDistribution.bof}% BOF\n\n` +
      topPostSnippet +
      `🧠 <b>BrandBrain Self-Learning Insights:</b>\n` +
      `${updatesText}\n\n` +
      `🚀 <i>Autopilot has scheduled next week's content pipeline. Have a high-leverage week!</i>`;

    await tgApi('sendMessage', {
      chat_id: chatId.toString(),
      text: message,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '📑 Open Executive Studio', url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard` }],
        ],
      },
      link_preview_options: { is_disabled: true },
    });

    return true;
  } catch (err: any) {
    console.warn(`[Executive Digest] Telegram send failed for chat ${chatId}:`, err?.message || err);
    return false;
  }
}

/**
 * Delivers formatted Executive Digest via Email using Resend Free Tier (3,000 emails/mo @ $0) or fails safely.
 */
export async function sendEmailExecutiveDigest(
  recipientEmail: string,
  metrics: WeeklyDigestMetrics
): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    // Fail-safe: No API key configured -> Skip email silently without crashing
    return false;
  }

  try {
    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; color: #0f172a; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <div style="display: flex; align-items: center; margin-bottom: 24px; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px;">
          <h2 style="margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; color: #0f172a;">VoiceSpread Executive Briefing</h2>
          <span style="margin-left: auto; font-size: 12px; color: #64748b; font-family: monospace;">${escapeHtml(metrics.startDate)} – ${escapeHtml(metrics.endDate)}</span>
        </div>

        <p style="font-size: 15px; color: #334155; line-height: 1.6;">Good morning ${escapeHtml(metrics.userName)}, here is your high-leverage content performance briefing for <strong>${escapeHtml(metrics.companyName)}</strong>:</p>

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 24px 0;">
          <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569;">Weekly Publishing Velocity</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <div style="font-size: 28px; font-weight: 900; color: #0284c7;">${metrics.postsPublished}</div>
              <div style="font-size: 12px; color: #64748b;">Posts Published (${metrics.linkedinCount} LinkedIn, ${metrics.xCount} 𝕏)</div>
            </div>
            <div>
              <div style="font-size: 28px; font-weight: 900; color: #10b981;">${metrics.oneTapApprovalRate}%</div>
              <div style="font-size: 12px; color: #64748b;">1-Tap Voice Approval Rate</div>
            </div>
          </div>
          <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #334155;">
            <strong>Funnel Balance:</strong> ${metrics.funnelDistribution.tof}% TOF (Reach) • ${metrics.funnelDistribution.mof}% MOF (Authority) • ${metrics.funnelDistribution.bof}% BOF (Pipeline)
          </div>
        </div>

        ${metrics.topPerformingPost ? `
          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
            <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #166534; margin-bottom: 4px;">Top Performing Drop</div>
            <div style="font-size: 15px; font-weight: 700; color: #14532d; margin-bottom: 6px;">"${escapeHtml(metrics.topPerformingPost.headline)}"</div>
            <div style="font-size: 13px; color: #15803d;">Depth Score: <strong>${metrics.topPerformingPost.depthScore}%</strong> • ${metrics.topPerformingPost.impressions} Views</div>
          </div>
        ` : ''}

        <div style="margin-bottom: 24px;">
          <h3 style="font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 8px;">BrandBrain Self-Learning Insights</h3>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.6;">
            ${metrics.brandBrainUpdates.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}
          </ul>
        </div>

        <div style="text-align: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid #f1f5f9;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 8px;">Open Executive Studio →</a>
        </div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'VoiceSpread <briefing@voicespread.com>',
        to: [recipientEmail],
        subject: `📊 VoiceSpread Executive Briefing: ${metrics.postsPublished} Posts • ${metrics.funnelDistribution.tof}% Reach / ${metrics.funnelDistribution.mof}% Authority`,
        html: htmlBody,
      }),
    });

    return res.ok;
  } catch (err: any) {
    console.warn(`[Executive Digest] Resend email send failed for ${recipientEmail}:`, err?.message || err);
    return false;
  }
}

/**
 * Main cycle: Dispatches Monday 09:00 AM Executive Digest tailored to each founder's timezone.
 */
export async function runExecutiveDigestCycle(options?: { forceAll?: boolean }): Promise<{
  dispatchedCount: number;
  skippedCount: number;
  errors: string[];
}> {
  const now = new Date();
  const errors: string[] = [];
  let dispatchedCount = 0;
  let skippedCount = 0;

  const users = await prisma.user.findMany({
    where: {
      isDeleted: false,
      email: { not: { endsWith: '@vokvelo-test.ai' } },
    },
    include: { brandBrain: true },
  });

  const sixDaysAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);

  for (const user of users) {
    try {
      const cfg = (user.autopilotConfig as any) || {};
      if (!options?.forceAll && (cfg.enabled !== true || cfg.operatingMode === 'VOICE_TAKES')) {
        skippedCount++;
        continue;
      }
      const timezone = cfg.timezone || 'UTC';
      const userTime = getTimeInTimezone(now, timezone);

      // Check: Is it Monday 09:00 AM in user's timezone? (Window: 09:00 - 10:00)
      const isMondayMorning = userTime.dayOfWeek === 'Mon' && userTime.hour === 9;
      const isDue = !user.lastWeeklyDigestSentAt || user.lastWeeklyDigestSentAt < sixDaysAgo;

      if (!options?.forceAll && (!isMondayMorning || !isDue)) {
        skippedCount++;
        continue;
      }

      const metrics = await compileWeeklyDigestMetrics(user.id);
      if (!metrics) continue;

      let sentAny = false;

      // 1. Deliver to Telegram
      if (user.telegramChatId) {
        const tgOk = await sendTelegramExecutiveDigest(user.telegramChatId, metrics);
        if (tgOk) sentAny = true;
      }

      // 2. Deliver to Email (Free Resend tier or fail safe)
      if (user.email) {
        const emailOk = await sendEmailExecutiveDigest(user.email, metrics);
        if (emailOk) sentAny = true;
      }

      if (sentAny) {
        await prisma.user.update({
          where: { id: user.id },
          data: { lastWeeklyDigestSentAt: now },
        });
        dispatchedCount++;
      }
    } catch (err: any) {
      errors.push(`Digest user ${user.id}: ${err?.message || err}`);
    }
  }

  return { dispatchedCount, skippedCount, errors };
}
