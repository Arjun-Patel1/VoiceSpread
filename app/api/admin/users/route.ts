import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { executeMode2AutopilotCycle } from '@/lib/agents/autopilot';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { getUserTierConfig } from '@/lib/tier-limits';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/users
 * Returns all registered tenant founders, their tiers, channel connection statuses,
 * autopilot configurations, and token expiry lifecycles.
 */
export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      include: {
        brandBrain: {
          select: {
            headline: true,
            targetAudience: true,
            corePillars: true,
            contrarianBeliefs: true,
            productContext: true,
            websiteUrl: true,
            companyLogoUrl: true,
            logoPlacement: true,
          },
        },
        _count: {
          select: {
            posts: true,
            milestones: true,
            featureInputs: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const todayPostCounts = await prisma.post.groupBy({
      by: ['userId'],
      where: {
        createdAt: { gte: startOfDay },
      },
      _count: { id: true },
    });

    const todayCountMap = new Map<string, number>();
    todayPostCounts.forEach((r) => todayCountMap.set(r.userId, r._count.id));

    const formattedUsers = users.map((u) => {
      let tokenDaysRemaining: number | null = null;
      let tokenStatus: 'CONNECTED' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_CONNECTED' = 'NOT_CONNECTED';

      if (u.linkedinMemberId && u.linkedinAccessToken) {
        if (u.linkedinTokenExpiry) {
          const diffMs = new Date(u.linkedinTokenExpiry).getTime() - now.getTime();
          tokenDaysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          if (tokenDaysRemaining <= 0) {
            tokenStatus = 'EXPIRED';
          } else if (tokenDaysRemaining <= 5) {
            tokenStatus = 'EXPIRING_SOON';
          } else {
            tokenStatus = 'CONNECTED';
          }
        } else {
          tokenStatus = 'CONNECTED';
          tokenDaysRemaining = 60;
        }
      }

      const rawAutopilot = u.autopilotConfig as any;
      const autopilot = {
        enabled: rawAutopilot?.enabled ?? true,
        mode: rawAutopilot?.approvalMode === 'AUTONOMOUS' ? 'AUTONOMOUS' : 'HIL',
        cadence: rawAutopilot?.cadence || 'MON_WED_FRI',
        generationTime: rawAutopilot?.generationTime || '06:00',
        uploadTime: rawAutopilot?.uploadTime || '08:30',
        timezone: rawAutopilot?.timezone || 'America/New_York',
        minScoreThreshold: rawAutopilot?.minScoreThreshold || 8.0,
      };

      return {
        id: u.id,
        name: u.name || 'Anonymous Founder',
        email: u.email,
        username: u.username || null,
        phoneNumber: u.phoneNumber || null,
        companyName: u.companyName || null,
        companyWebsite: u.companyWebsite || null,
        industry: u.industry || null,
        companyStage: u.companyStage || 'BOOTSTRAPPED',
        signupSource: u.signupSource || 'WEB_LANDING',
        onboardingCompleted: u.onboardingCompleted ?? false,
        role: u.role || 'USER',
        tier: u.tier || 'TRIAL',
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
        telegramConnected: Boolean(u.telegramChatId),
        telegramChatId: u.telegramChatId ? u.telegramChatId.toString() : null,
        telegramPairCode: u.telegramPairCode,
        linkedinConnected: Boolean(u.linkedinMemberId),
        linkedinMemberId: u.linkedinMemberId,
        linkedinTokenDaysRemaining: tokenDaysRemaining,
        linkedinTokenStatus: tokenStatus,
        autopilot,
        totalPosts: u._count.posts,
        todayPosts: todayCountMap.get(u.id) || 0,
        dailyLimit: getUserTierConfig(u.tier || 'TRIAL').dailyPostLimit,
        consecutiveInactiveDays: u.consecutiveInactiveDays || 0,
        lastEngagementAt: u.lastEngagementAt ? u.lastEngagementAt.toISOString() : null,
        totalMilestones: u._count.milestones,
        brandBrain: u.brandBrain,
        isDeleted: Boolean(u.isDeleted),
        deletedAt: u.deletedAt ? u.deletedAt.toISOString() : null,
      };
    });

    return NextResponse.json({
      success: true,
      totalUsers: formattedUsers.length,
      users: formattedUsers,
    });
  } catch (error: any) {
    console.error('[Admin Users API] Error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to retrieve tenants') },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/users
 * Updates tenant settings (tier, role, autopilot enabled/disabled).
 */
export async function PATCH(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { userId, tier, role, autopilotEnabled } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (tier) updateData.tier = tier;
    if (role) updateData.role = role;

    if (typeof autopilotEnabled === 'boolean') {
      const currentAutopilot = (existingUser.autopilotConfig as any) || {};
      updateData.autopilotConfig = {
        ...currentAutopilot,
        enabled: autopilotEnabled,
      };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        role: updatedUser.role,
        tier: updatedUser.tier,
        autopilotConfig: updatedUser.autopilotConfig,
      },
    });
  } catch (error: any) {
    console.error('[Admin Users API] Update error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to update tenant') },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users
 * Triggers an instant on-demand Mode 2 test generation for a given tenant.
 */
export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    const result = await executeMode2AutopilotCycle(userId);

    return NextResponse.json({
      success: true,
      message: 'Mode 2 autopilot cycle initiated successfully for tenant',
      result,
    });
  } catch (error: any) {
    console.error('[Admin Users API] Trigger error:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to trigger autopilot cycle') },
      { status: 500 }
    );
  }
}

