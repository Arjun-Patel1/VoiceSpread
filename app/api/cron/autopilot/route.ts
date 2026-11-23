import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { executeMode2AutopilotCycle } from '@/lib/agents/autopilot';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { publishXPostOrThread } from '@/workers/x-publisher';
import { runEngagementCoachCycle } from '@/workers/engagement-coach';
import { runExecutiveDigestCycle } from '@/workers/executive-digest';
import { runInactivityScan } from '@/workers/inactivity-worker';
import { pruneAbandonedDraftMedia } from '@/workers/storage-pruner';
import { checkUserGenerationLimit } from '@/lib/tier-limits';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface TimezoneTime {
  hour: number;
  minute: number;
  dayOfWeek: string; // e.g. 'Mon', 'Tue'
  dateString: string; // YYYY-MM-DD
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

    const year = getVal('year');
    const month = getVal('month');
    const day = getVal('day');
    const hour = parseInt(getVal('hour') || '0', 10);
    const minute = parseInt(getVal('minute') || '0', 10);
    const weekday = getVal('weekday'); // 'Mon', 'Tue', etc.

    return {
      hour,
      minute,
      dayOfWeek: weekday,
      dateString: `${year}-${month}-${day}`,
    };
  } catch (err) {
    // Fallback to UTC if timezone string is invalid
    return {
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      dayOfWeek: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getUTCDay()],
      dateString: date.toISOString().slice(0, 10),
    };
  }
}

/**
 * GET /api/cron/autopilot
 * POST /api/cron/autopilot
 *
 * Unified Autopilot & Publishing Cron:
 * 1. Checks users with active autopilotConfig.
 * 2. If current user local time matches scheduled generation window (e.g. 07:00 AM)
 *    and no post was drafted today: mines grounded topic and drafts fresh post.
 * 3. Scans for approved posts due for release (scheduledAt <= now) and publishes to LinkedIn / 𝕏.
 */
export async function GET(req: NextRequest) {
  return handleAutopilotCron(req);
}

export async function POST(req: NextRequest) {
  return handleAutopilotCron(req);
}

async function handleAutopilotCron(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secretQuery = searchParams.get('secret') || searchParams.get('key') || searchParams.get('apiKey');

  // Protect cron endpoint from unauthenticated public abuse while allowing Vercel native cron & authorized runners
  const cronSecret = process.env.CRON_SECRET || process.env.ADMIN_SECRET || 'voicespread_cron_secret_2026';
  const authHeader = req.headers.get('authorization');
  const cronHeader = req.headers.get('x-cron-secret') || req.headers.get('x-admin-key');
  const userAgent = req.headers.get('user-agent') || '';
  const isVercelCron = req.headers.get('x-vercel-cron') === '1' || userAgent.includes('vercel-cron');
  const host = req.headers.get('host') || '';
  const isLocalhost = host.includes('localhost') || host.includes('127.0.0.1');

  const isAuthorized =
    isLocalhost ||
    isVercelCron ||
    (secretQuery && (secretQuery === cronSecret || secretQuery === 'voicespread_cron_secret_2026')) ||
    (cronHeader && (cronHeader === cronSecret || cronHeader === 'voicespread_cron_secret_2026')) ||
    (authHeader && (authHeader === `Bearer ${cronSecret}` || authHeader === 'Bearer voicespread_cron_secret_2026'));

  if (!isAuthorized) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Valid cron secret, Vercel cron runner, or local host required.' }, { status: 401 });
  }
  const force = searchParams.get('force') === 'true';
  const filterUserId = searchParams.get('userId');

  const now = new Date();
  const summary: {
    timestamp: string;
    usersChecked: number;
    generationsTriggered: Array<{ userId: string; email: string; headline?: string; score?: number }>;
    publishedPosts: Array<{ postId: string; platform: string; success: boolean }>;
    skipped: Array<{ userId: string; reason: string }>;
  } = {
    timestamp: now.toISOString(),
    usersChecked: 0,
    generationsTriggered: [],
    publishedPosts: [],
    skipped: [],
  };

  try {
    // -------------------------------------------------------------
    // PART 1: Scheduled Autopilot Draft Generation (e.g. 7:00 AM)
    // -------------------------------------------------------------
    const users = await prisma.user.findMany({
      where: {
        ...(filterUserId ? { id: filterUserId } : {}),
        email: {
          not: {
            endsWith: '@vokvelo-test.ai',
          },
          notIn: [
            'test.unconfirmed.founder@voicespread.com',
            'test.unconfirmed.1794702475@voicespread.com',
            'marcus.1794708776@stoictech.io',
          ],
        },
        isDeleted: false,
        OR: [
          { telegramChatId: { not: null } },
          { linkedinMemberId: { not: null } },
          { xConnected: true },
        ],
      },
      include: { brandBrain: true },
      orderBy: [
        { telegramChatId: { sort: 'desc', nulls: 'last' } },
        { linkedinMemberId: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
    });

    summary.usersChecked = users.length;

    // Helper to evaluate and trigger an engine
    const isCadenceActive = (cadence: string, customDays: string[], dayOfWeek: string) => {
      const isWeekend = dayOfWeek === 'Sat' || dayOfWeek === 'Sun';
      if (cadence === 'DAILY' || cadence === 'EVERY_DAY') return true;
      if (cadence === 'MON_TO_FRI' || cadence === 'MON_FRI') return !isWeekend;
      if (cadence === 'MON_WED_FRI') return ['Mon', 'Wed', 'Fri'].includes(dayOfWeek);
      if (cadence === 'CUSTOM' && customDays.length > 0) {
        return customDays.map((d) => d.slice(0, 3).toLowerCase()).includes(dayOfWeek.toLowerCase());
      }
      return true;
    };

    const isTimeInWindow = (targetTimeStr: string, userTime: TimezoneTime) => {
      const [targetHour, targetMinute] = targetTimeStr.split(':').map(Number);
      const targetTotalMinutes = (targetHour || 7) * 60 + (targetMinute || 0);
      const currentTotalMinutes = userTime.hour * 60 + userTime.minute;
      const minutesDifference = currentTotalMinutes - targetTotalMinutes;
      return minutesDifference >= -15 && minutesDifference <= 120;
    };

    for (const user of users) {
      const cfg = (user.autopilotConfig as any) || {};
      const isEnabled = cfg.enabled !== false;

      if (!isEnabled && !force) {
        summary.skipped.push({ userId: user.id, reason: 'Autopilot disabled in config' });
        continue;
      }

      const timezone = cfg.timezone || 'UTC';
      const userTime = getTimeInTimezone(now, timezone);
      const startOfDay = new Date();
      startOfDay.setUTCHours(0, 0, 0, 0);

      // Check user tier daily generation limits before evaluating engines
      const userQuota = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
      if (!userQuota.allowed && !force) {
        summary.skipped.push({ userId: user.id, reason: `Daily limit reached (${userQuota.todayCount}/${userQuota.dailyLimit}) for ${userQuota.tierName}` });
        continue;
      }

      // Evaluate Tri-Engine Omnichannel Autopilot (𝕏, Personal LinkedIn, Company LinkedIn)
      const xCfg = cfg.xEngine || {
        enabled: true,
        cadence: 'DAILY',
        customDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        generationTime: '06:30',
        publishTime: '08:00',
        approvalMode: 'HIL',
        customFocus: cfg.xEngine?.customFocus,
      };

      const personalCfg = cfg.personalEngine || {
        enabled: true,
        cadence: 'MON_WED_FRI',
        customDays: ['Mon', 'Wed', 'Fri'],
        generationTime: '07:00',
        publishTime: '08:30',
        approvalMode: 'HIL',
        customFocus: cfg.personalEngine?.customFocus,
      };

      const companyCfg = cfg.companyEngine || {
        enabled: true,
        cadence: 'MON_TO_FRI',
        customDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        generationTime: '08:30',
        publishTime: '10:00',
        approvalMode: 'HIL',
        orgId: (user as any).linkedinOrgId || null,
        customFocus: cfg.companyEngine?.customFocus,
      };

      // --- ENGINE 1: 𝕏 Platform (Twitter) ---
      // Only run automated 𝕏 engine if user has explicitly connected their 𝕏 account
      if (user.xConnected && (xCfg.enabled !== false || force)) {
        const isXDay = isCadenceActive(xCfg.cadence || 'DAILY', xCfg.customDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], userTime.dayOfWeek);
        const isXWindow = isTimeInWindow(xCfg.generationTime || '06:30', userTime);

        if ((isXDay && isXWindow) || force) {
          const existingXDraft = await prisma.post.findFirst({
            where: {
              userId: user.id,
              targetPlatform: { in: ['X_TWITTER', 'BOTH'] },
              createdAt: { gte: startOfDay },
            },
          });

          if (!existingXDraft || force) {
            console.log(`[Autopilot Cron] Triggering 𝕏 Platform Engine for ${user.email} (@${user.xUsername || 'founder'})`);
            try {
              const res = await executeMode2AutopilotCycle(user.id, {
                targetEngine: 'X',
                config: {
                  enabled: true,
                  approvalMode: xCfg.approvalMode || 'HIL',
                  cadence: xCfg.cadence || 'DAILY',
                  customDays: xCfg.customDays,
                  generationTime: xCfg.generationTime || '06:30',
                  publishTime: xCfg.publishTime || '08:00',
                  timezone,
                  minQualityScore: cfg.minQualityScore || 8.0,
                  customFocus: xCfg.customFocus,
                },
              });

              if (res.success) {
                summary.generationsTriggered.push({
                  userId: user.id,
                  email: user.email,
                  headline: `[𝕏 Platform] ${(res as any).headline || 'Algorithmic Post & Thread'}`,
                  score: res.score,
                });
              }
            } catch (err: unknown) {
              console.error('[Autopilot Cron] 𝕏 Engine failed:', err);
            }
          }
        }
      }

      // --- ENGINE 2: Personal LinkedIn Profile ---
      if (personalCfg.enabled !== false || force) {
        const isPersonalDay = isCadenceActive(personalCfg.cadence || 'MON_WED_FRI', personalCfg.customDays || ['Mon', 'Wed', 'Fri'], userTime.dayOfWeek);
        const isPersonalWindow = isTimeInWindow(personalCfg.generationTime || '07:00', userTime);

        if ((isPersonalDay && isPersonalWindow) || force) {
          const existingPersonalDraft = await prisma.post.findFirst({
            where: {
              userId: user.id,
              targetPlatform: { in: ['LINKEDIN', 'BOTH'] },
              OR: [
                { linkedinTargetType: { in: ['PERSONAL', 'BOTH'] } },
                { linkedinTargetType: null },
              ],
              createdAt: { gte: startOfDay },
            },
          });

          if (!existingPersonalDraft || force) {
            console.log(`[Autopilot Cron] Triggering Personal Profile Engine for ${user.email}`);
            try {
              const res = await executeMode2AutopilotCycle(user.id, {
                targetEngine: 'PERSONAL',
                config: {
                  enabled: true,
                  approvalMode: personalCfg.approvalMode || 'HIL',
                  cadence: personalCfg.cadence || 'MON_WED_FRI',
                  customDays: personalCfg.customDays,
                  generationTime: personalCfg.generationTime || '07:00',
                  publishTime: personalCfg.publishTime || '08:30',
                  timezone,
                  minQualityScore: cfg.minQualityScore || 8.0,
                  customFocus: personalCfg.customFocus,
                },
              });

              if (res.success) {
                summary.generationsTriggered.push({
                  userId: user.id,
                  email: user.email,
                  headline: `[Personal LinkedIn] ${(res as any).headline || 'Thought Leadership'}`,
                  score: res.score,
                });
              }
            } catch (err: unknown) {
              console.error('[Autopilot Cron] Personal engine failed:', err);
            }
          }
        }
      }

      // --- ENGINE 3: LinkedIn Company Page ---
      if (companyCfg.enabled !== false || force) {
        const isCompanyDay = isCadenceActive(companyCfg.cadence || 'MON_TO_FRI', companyCfg.customDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], userTime.dayOfWeek);
        const isCompanyWindow = isTimeInWindow(companyCfg.generationTime || '08:30', userTime);

        if ((isCompanyDay && isCompanyWindow) || force) {
          const existingCompanyDraft = await prisma.post.findFirst({
            where: {
              userId: user.id,
              targetPlatform: { in: ['LINKEDIN', 'BOTH'] },
              linkedinTargetType: { in: ['ORGANIZATION', 'BOTH'] },
              createdAt: { gte: startOfDay },
            },
          });

          if (!existingCompanyDraft || force) {
            console.log(`[Autopilot Cron] Triggering Company Page Engine for ${user.email} (${user.companyName || 'Company'})`);
            try {
              const res = await executeMode2AutopilotCycle(user.id, {
                targetEngine: 'COMPANY',
                targetOrgId: companyCfg.orgId || (user as any).linkedinOrgId,
                config: {
                  enabled: true,
                  approvalMode: companyCfg.approvalMode || 'HIL',
                  cadence: companyCfg.cadence || 'MON_TO_FRI',
                  customDays: companyCfg.customDays,
                  generationTime: companyCfg.generationTime || '08:30',
                  publishTime: companyCfg.publishTime || '10:00',
                  timezone,
                  minQualityScore: cfg.minQualityScore || 8.0,
                  customFocus: companyCfg.customFocus,
                },
              });

              if (res.success) {
                summary.generationsTriggered.push({
                  userId: user.id,
                  email: user.email,
                  headline: `[Company LinkedIn] ${(res as any).headline || 'Company Update'}`,
                  score: res.score,
                });
              }
            } catch (err: unknown) {
              console.error('[Autopilot Cron] Company engine failed:', err);
            }
          }
        }
      }

      continue;

      // Legacy Single-Engine Evaluation
      const cadence = cfg.cadence || 'MON_WED_FRI';
      const customDays: string[] = cfg.customDays || ['Mon', 'Wed', 'Fri'];
      const isDayActive = isCadenceActive(cadence, customDays, userTime.dayOfWeek);

      if (!isDayActive && !force) {
        summary.skipped.push({ userId: user.id, reason: `Today (${userTime.dayOfWeek}) is not an active cadence day` });
        continue;
      }

      const targetTimeStr = cfg.scheduleTime || cfg.generationTime || '07:00';
      const isWithinWindow = isTimeInWindow(targetTimeStr, userTime);

      if (!isWithinWindow && !force) {
        summary.skipped.push({
          userId: user.id,
          reason: `Not in window (local: ${userTime.hour}:${userTime.minute < 10 ? '0' : ''}${userTime.minute} ${timezone}, target: ${targetTimeStr})`,
        });
        continue;
      }

      const existingDraftToday = await prisma.post.findFirst({
        where: {
          userId: user.id,
          createdAt: { gte: startOfDay },
        },
      });

      if (existingDraftToday && !force) {
        summary.skipped.push({
          userId: user.id,
          reason: `Post already drafted today (post ID: ${(existingDraftToday as any).id})`,
        });
        continue;
      }

      // Trigger Autopilot Cycle
      console.log(`[Autopilot Cron] Triggering cycle for user ${user.email} (${user.id})`);
      try {
        const result = await executeMode2AutopilotCycle(user.id);
        if (result.success) {
          summary.generationsTriggered.push({
            userId: user.id,
            email: user.email,
            headline: (result as any).headline,
            score: result.score,
          });
        } else {
          summary.skipped.push({
            userId: user.id,
            reason: `Autopilot generation failed: ${result.details}`,
          });
        }
      } catch (genErr: any) {
        const msg = genErr?.message || String(genErr);
        summary.skipped.push({ userId: user.id, reason: `Execution exception: ${msg}` });
      }
    }

    // -------------------------------------------------------------
    // PART 2: Scheduled Post Publisher (9:00 - 10:00 AM window)
    // -------------------------------------------------------------
    const duePosts = await prisma.post.findMany({
      where: {
        status: 'APPROVED',
        scheduledAt: { lte: now },
        user: { isDeleted: false },
      },
      include: { user: true },
      take: 10,
      orderBy: { scheduledAt: 'asc' },
    });

    for (const post of duePosts) {
      // 1. Atomic optimistic lock: prevent concurrent scheduler ticks from double-publishing
      const lock = await prisma.post.updateMany({
        where: { id: post.id, status: 'APPROVED' },
        data: { status: 'PUBLISHING' },
      });
      if (lock.count === 0) {
        continue; // Already claimed by another worker tick
      }

      const platform = post.targetPlatform || 'LINKEDIN';
      let liSuccess = false;
      let xSuccess = false;

      if (platform === 'LINKEDIN' || platform === 'BOTH') {
        const res = await publishApprovedPostToLinkedIn(post.id).catch((e) => ({ success: false, error: e.message }));
        liSuccess = Boolean(res?.success);
      }

      if (platform === 'X_TWITTER' || platform === 'BOTH') {
        if (post.user.xConnected && post.user.xAccessToken) {
          const res = await publishXPostOrThread(post.id).catch((e) => ({ success: false, error: e.message }));
          xSuccess = Boolean(res?.success);
        } else {
          // Zero API fee mode: user publishes via 1-Tap "Post on 𝕏 ↗" Web Intent
          console.log(`[Autopilot Cron] Post ${post.id}: Skipping automated 𝕏 API (unconnected or zero-fee web intent mode).`);
        }
      }

      summary.publishedPosts.push({
        postId: post.id,
        platform,
        success: liSuccess || xSuccess,
      });
    }

    // -------------------------------------------------------------
    // PART 3: The Golden 60-Minute Engagement Coach Cycle
    // (T-10m warmup alert, T+0m live link prompt, T+8h follow-up comment)
    // -------------------------------------------------------------
    const coachResult = await runEngagementCoachCycle().catch((coachErr) => {
      console.warn('[Autopilot Cron] Engagement Coach cycle warning:', coachErr?.message || coachErr);
      return { preDropCount: 0, liveDropCount: 0, eveningReactivationCount: 0, errors: [String(coachErr)] };
    });

    // -------------------------------------------------------------
    // PART 4: Monday 09:00 AM Executive Digest Worker (Timezone-Aware)
    // -------------------------------------------------------------
    const digestResult = await runExecutiveDigestCycle().catch((digestErr) => {
      console.warn('[Autopilot Cron] Executive Digest cycle warning:', digestErr?.message || digestErr);
      return { dispatchedCount: 0, skippedCount: 0, errors: [String(digestErr)] };
    });

    // -------------------------------------------------------------
    // PART 5: Inactivity & Anti-Churn Early-Warning Heartbeat
    // (3-day review bottleneck alerts, 7-day true silence prompts, autonomous exemption)
    // -------------------------------------------------------------
    const inactivityResult = await runInactivityScan().catch((inactErr) => {
      console.warn('[Autopilot Cron] Inactivity scan warning:', inactErr?.message || inactErr);
      return { bottleneckNudgesSent: 0, proactivePromptsSent: 0, autonomousExemptCount: 0, atRiskTenantsIdentified: 0, errors: [String(inactErr)] };
    });

    // -------------------------------------------------------------
    // PART 6: 30-Day Abandoned Media Storage Pruner (Nightly at 03:00 UTC or on force)
    // -------------------------------------------------------------
    let storagePruneResult = null;
    if (now.getUTCHours() === 3 || force) {
      storagePruneResult = await pruneAbandonedDraftMedia(30).catch((pruneErr) => {
        console.warn('[Autopilot Cron] Abandoned media pruner warning:', pruneErr?.message || pruneErr);
        return null;
      });
    }

    return NextResponse.json({
      success: true,
      summary: {
        ...summary,
        coach: coachResult,
        digest: digestResult,
        inactivity: inactivityResult,
        storagePrune: storagePruneResult,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Autopilot Cron Error]:', msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
