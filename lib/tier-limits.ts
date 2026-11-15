import { prisma } from '@/lib/prisma';

export type PlanTier = 'TRIAL' | 'STARTER' | 'PRO' | 'SCALE' | 'ENTERPRISE';

export interface TierConfig {
  id: PlanTier;
  name: string;
  badge: string;
  dailyPostLimit: number;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  maxProfiles: number;
  carouselThemeCount: number;
  hasTelegramVoice: boolean;
  hasAutonomousMode2: boolean;
  hasDualEngineCompany: boolean;
  hasBrandBrainSelfLearning: boolean;
  hasFirstCommentInjector: boolean;
  hasCustomTypography: boolean;
  hasTeamApprovalWorkflow: boolean;
  description: string;
}

export const TIER_CONFIGS: Record<string, TierConfig> = {
  TRIAL: {
    id: 'TRIAL',
    name: '14-Day Free VIP Trial',
    badge: '14-Day Trial',
    dailyPostLimit: 3,
    monthlyPriceUsd: 0,
    annualPriceUsd: 0,
    maxProfiles: 1,
    carouselThemeCount: 5,
    hasTelegramVoice: true,
    hasAutonomousMode2: false,
    hasDualEngineCompany: false,
    hasBrandBrainSelfLearning: false,
    hasFirstCommentInjector: false,
    hasCustomTypography: false,
    hasTeamApprovalWorkflow: false,
    description: '3 posts/day • Mode 1 HIL review • 5 standard carousel themes',
  },
  STARTER: {
    id: 'STARTER',
    name: 'Starter Tier',
    badge: 'Starter',
    dailyPostLimit: 5,
    monthlyPriceUsd: 29,
    annualPriceUsd: 24,
    maxProfiles: 1,
    carouselThemeCount: 5,
    hasTelegramVoice: true,
    hasAutonomousMode2: false,
    hasDualEngineCompany: false,
    hasBrandBrainSelfLearning: false,
    hasFirstCommentInjector: false,
    hasCustomTypography: false,
    hasTeamApprovalWorkflow: false,
    description: '5 posts/day • Telegram voice intake • 1:1 brand watermarking',
  },
  PRO: {
    id: 'PRO',
    name: 'Founder Pro',
    badge: 'Founder Pro',
    dailyPostLimit: 20,
    monthlyPriceUsd: 99,
    annualPriceUsd: 79,
    maxProfiles: 2,
    carouselThemeCount: 40,
    hasTelegramVoice: true,
    hasAutonomousMode2: true,
    hasDualEngineCompany: true,
    hasBrandBrainSelfLearning: true,
    hasFirstCommentInjector: true,
    hasCustomTypography: false,
    hasTeamApprovalWorkflow: false,
    description: '20 posts/day • Mode 2 Trend Mining • BrandBrain self-learning • 40+ themes',
  },
  SCALE: {
    id: 'SCALE',
    name: 'Scale & Executive Team',
    badge: 'Scale Team',
    dailyPostLimit: 50,
    monthlyPriceUsd: 179,
    annualPriceUsd: 143,
    maxProfiles: 5,
    carouselThemeCount: 40,
    hasTelegramVoice: true,
    hasAutonomousMode2: true,
    hasDualEngineCompany: true,
    hasBrandBrainSelfLearning: true,
    hasFirstCommentInjector: true,
    hasCustomTypography: true,
    hasTeamApprovalWorkflow: true,
    description: '50 posts/day • Up to 5 profiles • Custom typography & palettes • Team approvals',
  },
  ENTERPRISE: {
    id: 'ENTERPRISE',
    name: 'Scale & Executive Team',
    badge: 'Enterprise',
    dailyPostLimit: 50,
    monthlyPriceUsd: 179,
    annualPriceUsd: 143,
    maxProfiles: 5,
    carouselThemeCount: 40,
    hasTelegramVoice: true,
    hasAutonomousMode2: true,
    hasDualEngineCompany: true,
    hasBrandBrainSelfLearning: true,
    hasFirstCommentInjector: true,
    hasCustomTypography: true,
    hasTeamApprovalWorkflow: true,
    description: '50 posts/day • Up to 5 profiles • Custom typography & palettes • Team approvals',
  },
};

/**
 * Returns the normalized tier configuration.
 * Fallbacks to TRIAL if not found.
 */
export function getUserTierConfig(tier?: string | null): TierConfig {
  if (!tier) return TIER_CONFIGS.TRIAL;
  const normalized = tier.toUpperCase().trim();
  return TIER_CONFIGS[normalized] || TIER_CONFIGS.TRIAL;
}

/**
 * Returns the number of posts created by the user today (UTC start of day).
 */
export async function getTodayPostCount(userId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  return prisma.post.count({
    where: {
      userId,
      createdAt: { gte: startOfDay },
    },
  });
}

/**
 * Checks whether user has reached their daily post limit based on tier.
 */
export async function checkUserGenerationLimit(
  userId: string,
  tier: string = 'TRIAL'
): Promise<{
  allowed: boolean;
  todayCount: number;
  dailyLimit: number;
  tier: string;
  tierName: string;
  remainingToday: number;
  isTrialExpired?: boolean;
  upgradeMessage?: string;
}> {
  const config = getUserTierConfig(tier);

  // Check 14-day trial expiration if user is on TRIAL tier
  if (config.id === 'TRIAL') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { trialEndsAt: true, createdAt: true },
    });

    if (user) {
      const trialEnd = user.trialEndsAt || new Date(user.createdAt.getTime() + 14 * 24 * 60 * 60 * 1000);
      if (new Date() > trialEnd) {
        return {
          allowed: false,
          todayCount: 0,
          dailyLimit: 0,
          tier: 'TRIAL',
          tierName: 'Trial Expired',
          remainingToday: 0,
          isTrialExpired: true,
          upgradeMessage: 'Your 14-day free VIP trial has expired. Upgrade to Starter ($29/mo) or Founder Pro ($99/mo) to continue generating posts.',
        };
      }
    }
  }

  const todayCount = await getTodayPostCount(userId);
  const remainingToday = Math.max(0, config.dailyPostLimit - todayCount);
  const allowed = todayCount < config.dailyPostLimit;

  return {
    allowed,
    todayCount,
    dailyLimit: config.dailyPostLimit,
    tier: config.id,
    tierName: config.name,
    remainingToday,
    upgradeMessage: allowed
      ? undefined
      : `Daily limit of ${config.dailyPostLimit} posts reached for your ${config.name}. Upgrade your plan for higher generation limits.`,
  };
}
