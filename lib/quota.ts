import { prisma } from '@/lib/prisma';

export type SubscriptionTier = 'STARTER' | 'PRO' | 'SCALE';

export interface TierConfig {
  name: string;
  monthlyLimit: number;
  monthlyPriceUsd: number;
  annualPriceMonthlyUsd: number;
  pdfCarouselsAllowed: boolean;
  mode2AutopilotAllowed: boolean;
  maxBrands: number;
}

export const TIER_LIMITS: Record<SubscriptionTier, TierConfig> = {
  STARTER: {
    name: 'Starter',
    monthlyLimit: 15,
    monthlyPriceUsd: 49,
    annualPriceMonthlyUsd: 39,
    pdfCarouselsAllowed: false,
    mode2AutopilotAllowed: false,
    maxBrands: 1,
  },
  PRO: {
    name: 'Founder Pro',
    monthlyLimit: 45,
    monthlyPriceUsd: 149,
    annualPriceMonthlyUsd: 119,
    pdfCarouselsAllowed: true,
    mode2AutopilotAllowed: true,
    maxBrands: 1,
  },
  SCALE: {
    name: 'Scale & Agency',
    monthlyLimit: 999999, // Uncapped
    monthlyPriceUsd: 399,
    annualPriceMonthlyUsd: 319,
    pdfCarouselsAllowed: true,
    mode2AutopilotAllowed: true,
    maxBrands: 5,
  },
};

export interface QuotaCheckResult {
  allowed: boolean;
  tier: SubscriptionTier;
  postsThisMonth: number;
  monthlyLimit: number;
  remaining: number;
  message?: string;
  upgradeSuggestedTier?: SubscriptionTier;
}

/**
 * Checks whether a user has remaining post generation quota in their current monthly billing cycle.
 */
export async function checkUserTierLimit(userId: string): Promise<QuotaCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, tier: true, email: true },
  });

  const rawTier = (user?.tier?.toUpperCase() || 'PRO') as SubscriptionTier;
  const tier: SubscriptionTier = TIER_LIMITS[rawTier] ? rawTier : 'PRO';
  const config = TIER_LIMITS[tier];

  // Calculate start of current billing month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const postsThisMonth = await prisma.post.count({
    where: {
      userId,
      createdAt: { gte: startOfMonth },
      status: { notIn: ['DISCARDED', 'REJECTED'] },
    },
  });

  const remaining = Math.max(0, config.monthlyLimit - postsThisMonth);

  if (postsThisMonth >= config.monthlyLimit) {
    const nextTier: SubscriptionTier = tier === 'STARTER' ? 'PRO' : 'SCALE';
    return {
      allowed: false,
      tier,
      postsThisMonth,
      monthlyLimit: config.monthlyLimit,
      remaining: 0,
      upgradeSuggestedTier: nextTier,
      message: `You have reached your monthly quota of ${config.monthlyLimit} posts on the ${config.name} plan. Upgrade to ${TIER_LIMITS[nextTier].name} to continue generating.`,
    };
  }

  return {
    allowed: true,
    tier,
    postsThisMonth,
    monthlyLimit: config.monthlyLimit,
    remaining,
  };
}

