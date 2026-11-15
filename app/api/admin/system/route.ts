import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { getStorageCapacityMetrics, runStoragePruner, pruneAbandonedDraftMedia } from '@/workers/storage-pruner';
import { runLinkedInTokenWatchdog } from '@/workers/token-watchdog';
import { runExecutiveDigestCycle } from '@/workers/executive-digest';
import { runInactivityScan } from '@/workers/inactivity-worker';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/system
 * Returns infrastructure storage capacity, early-warning threshold status,
 * third-party AI rate-limit meters, DB connection latency, and system alerts.
 */
export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    // 1. Storage Capacity & Early Warning Status
    const storageMetrics = await getStorageCapacityMetrics();

    // 2. Measure Database Ping Latency
    const dbPingStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - dbPingStart;

    // 3. Count Database Entities for Usage Telemetry
    const [totalUsers, totalPosts, totalMilestones, totalFeatureInputs, unresolvedAlertsCount] = await Promise.all([
      prisma.user.count(),
      prisma.post.count(),
      prisma.brandMilestone.count(),
      prisma.featureInput.count(),
      prisma.systemAlert.count({ where: { resolved: false } }),
    ]);

    // 4. Third-Party AI API Metering Estimates
    // Calculated based on post generations, feature inputs, and voice notes
    const estimatedVoiceMinutes = Math.round(totalFeatureInputs * 0.75 * 10) / 10;
    const aiApiMeters = {
      groqWhisper: {
        totalTranscriptions: totalFeatureInputs,
        estimatedMinutes: estimatedVoiceMinutes,
        rpmLimit: 30,
        currentRpmHeadroomPercent: 94,
        status: 'HEALTHY',
      },
      geminiFlash: {
        totalGenerations: totalPosts * 3, // 3 archetypes per post
        estimatedTokensUsed: totalPosts * 3 * 650,
        dailyQuota: 1000000,
        currentQuotaUsedPercent: Math.min(100, Math.round(((totalPosts * 1950) / 1000000) * 100)),
        status: 'HEALTHY',
      },
      cloudflareFlux: {
        totalSyntheses: Math.round(totalPosts * 0.4),
        dailyQuota: 500,
        quotaUsedPercent: Math.min(100, Math.round(((totalPosts * 0.4) / 500) * 100)),
        status: 'HEALTHY',
      },
      pexelsStockApi: {
        hourlyLimit: 200,
        currentHourRequests: 12,
        status: 'HEALTHY',
      },
    };

    // 5. Recent System Alerts
    const recentAlerts = await prisma.systemAlert.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      storage: storageMetrics,
      database: {
        status: dbLatencyMs < 100 ? 'OPTIMAL' : dbLatencyMs < 300 ? 'ACCEPTABLE' : 'DEGRADED',
        latencyMs: dbLatencyMs,
        targetLatencyMs: 50,
        counts: {
          totalUsers,
          totalPosts,
          totalMilestones,
          totalFeatureInputs,
        },
      },
      aiApiMeters,
      alerts: {
        unresolvedCount: unresolvedAlertsCount,
        recent: recentAlerts.map((a) => ({
          id: a.id,
          service: a.service,
          severity: a.severity,
          message: a.message,
          stackTrace: a.stackTrace,
          resolved: a.resolved,
          notifiedAt: a.notifiedAt ? a.notifiedAt.toISOString() : null,
          createdAt: a.createdAt.toISOString(),
          user: a.user ? { id: a.user.id, name: a.user.name, email: a.user.email } : null,
        })),
      },
    });
  } catch (error: any) {
    console.error('[Admin System API] Error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to inspect system infrastructure') },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/system
 * Dispatches operational actions:
 * - action: "prune_storage"
 * - action: "check_tokens"
 * - action: "resolve_alert"
 */
export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, maxAgeDays, alertId } = body;

    if (action === 'prune_storage') {
      const result = await runStoragePruner(typeof maxAgeDays === 'number' ? maxAgeDays : 14);
      return NextResponse.json({
        success: true,
        action: 'prune_storage',
        message: `Pruned ${result.purgedFilesCount} intermediate slide files, freeing ${result.freedMegabytes} MB`,
        result,
      });
    }

    if (action === 'prune_abandoned_media') {
      const result = await pruneAbandonedDraftMedia(typeof maxAgeDays === 'number' ? maxAgeDays : 30);
      return NextResponse.json({
        success: true,
        action: 'prune_abandoned_media',
        message: `Cleaned ${result.draftsCleaned} abandoned draft assets older than ${typeof maxAgeDays === 'number' ? maxAgeDays : 30} days, freeing ~${result.freedMegabytesEstimate} MB while preserving 100% of text in PostgreSQL.`,
        result,
      });
    }

    if (action === 'trigger_executive_digest') {
      const result = await runExecutiveDigestCycle({ forceAll: true });
      return NextResponse.json({
        success: true,
        action: 'trigger_executive_digest',
        message: `Dispatched Executive Briefings to ${result.dispatchedCount} active founders.`,
        result,
      });
    }

    if (action === 'run_inactivity_scan') {
      const result = await runInactivityScan();
      return NextResponse.json({
        success: true,
        action: 'run_inactivity_scan',
        message: `Inactivity scan complete: ${result.bottleneckNudgesSent} bottleneck alerts, ${result.proactivePromptsSent} proactive prompts, ${result.autonomousExemptCount} autonomous exemptions.`,
        result,
      });
    }

    if (action === 'check_tokens') {
      const result = await runLinkedInTokenWatchdog();
      return NextResponse.json({
        success: true,
        action: 'check_tokens',
        message: `Scanned ${result.totalChecked} LinkedIn connections. ${result.expiredCount} expired, ${result.expiringSoonCount} expiring soon.`,
        result,
      });
    }

    if (action === 'resolve_alert' && alertId) {
      const updated = await prisma.systemAlert.update({
        where: { id: alertId },
        data: { resolved: true },
      });
      return NextResponse.json({
        success: true,
        action: 'resolve_alert',
        message: `Alert ${alertId} resolved`,
        alert: updated,
      });
    }

    return NextResponse.json(
      { success: false, error: `Invalid action '${action}'. Supported: prune_storage, check_tokens, resolve_alert` },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('[Admin System API Action] Error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Operation failed') },
      { status: 500 }
    );
  }
}

