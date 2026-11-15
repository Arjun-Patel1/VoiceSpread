import { prisma } from '@/lib/prisma';
import { FunnelStage, PostArchetype, MediaType } from '@prisma/client';

export interface FunnelDistribution {
  total: number;
  tof: number;
  mof: number;
  bof: number;
  percentages: {
    tof: number;
    mof: number;
    bof: number;
  };
}

export interface FunnelRecommendation {
  recommendedStage: FunnelStage;
  reason: string;
  isConsecutiveBofPrevented: boolean;
  currentPercentages: {
    tof: number;
    mof: number;
    bof: number;
  };
  recommendedArchetype: PostArchetype;
  recommendedMediaType: MediaType;
}

/**
 * Classifies a post into Top of Funnel (TOF), Middle of Funnel (MOF), or Bottom of Funnel (BOF).
 * - TOF: 40% target. Reach, broad audience growth, contrarian lessons, founder vulnerability, building in public.
 * - MOF: 40% target. Authority, depth score, saves, 5-slide PDF carousels, architecture playbooks, SOPs.
 * - BOF: 20% target. Pipeline, inbound inquiries, customer case studies, product teardowns, architecture calls.
 */
export function classifyPostFunnelStage(params: {
  archetype?: string | PostArchetype;
  mediaType?: string | MediaType;
  promptText?: string;
  finalText?: string;
  hasCarouselSlides?: boolean;
}): FunnelStage {
  const { archetype, mediaType, promptText = '', finalText = '', hasCarouselSlides } = params;
  const combinedText = `${promptText} ${finalText}`.toLowerCase();

  // 1. BOF Indicators: Customer case study, ROI teardown, pipeline generation, client results
  const isCaseStudyArchetype = archetype === 'CASE_STUDY' || archetype === PostArchetype.CASE_STUDY;
  const hasBofKeywords =
    combinedText.includes('case study') ||
    combinedText.includes('customer win') ||
    combinedText.includes('client result') ||
    combinedText.includes('closed $') ||
    combinedText.includes('migrated from') ||
    combinedText.includes('how we helped') ||
    combinedText.includes('book a call') ||
    combinedText.includes('book an architecture call') ||
    combinedText.includes('architecture review call');

  if (isCaseStudyArchetype || hasBofKeywords) {
    return 'BOF';
  }

  // 2. MOF Indicators: Authority building, 5-slide carousels, step-by-step SOPs, technical architecture breakdowns
  const isCarousel = mediaType === 'CAROUSEL_PDF' || mediaType === MediaType.CAROUSEL_PDF || hasCarouselSlides;
  const isPlaybookArchetype = archetype === 'PLAYBOOK' || archetype === PostArchetype.PLAYBOOK;
  const hasMofKeywords =
    combinedText.includes('playbook') ||
    combinedText.includes('framework') ||
    combinedText.includes('step-by-step') ||
    combinedText.includes('architecture breakdown') ||
    combinedText.includes('sop') ||
    combinedText.includes('deep dive') ||
    combinedText.includes('save for later') ||
    combinedText.includes('bookmark this');

  if (isCarousel || isPlaybookArchetype || hasMofKeywords) {
    return 'MOF';
  }

  // 3. TOF Default: Contrarian hooks, vulnerability, building in public, broad viral distribution
  return 'TOF';
}

/**
 * Calculates the current funnel stage distribution across the user's last N posts.
 */
export async function calculateFunnelDistribution(
  userId: string,
  lookbackCount: number = 10
): Promise<FunnelDistribution> {
  const recentPosts = await prisma.post.findMany({
    where: {
      userId,
      status: { in: ['PUBLISHED', 'APPROVED', 'PENDING_APPROVAL'] },
    },
    orderBy: { createdAt: 'desc' },
    take: lookbackCount,
    select: {
      id: true,
      funnelStage: true,
      selectedArchetype: true,
      mediaType: true,
      finalText: true,
    },
  });

  if (recentPosts.length === 0) {
    return {
      total: 0,
      tof: 0,
      mof: 0,
      bof: 0,
      percentages: { tof: 0, mof: 0, bof: 0 },
    };
  }

  let tof = 0;
  let mof = 0;
  let bof = 0;

  for (const post of recentPosts) {
    const stage =
      post.funnelStage ||
      classifyPostFunnelStage({
        archetype: post.selectedArchetype,
        mediaType: post.mediaType,
        finalText: post.finalText,
      });

    if (stage === 'BOF') bof++;
    else if (stage === 'MOF') mof++;
    else tof++;
  }

  const total = recentPosts.length;
  const percentages = {
    tof: Math.round((tof / total) * 100),
    mof: Math.round((mof / total) * 100),
    bof: Math.round((bof / total) * 100),
  };

  return { total, tof, mof, bof, percentages };
}

/**
 * Recommends the next Funnel Stage to maintain the healthy 40% TOF / 40% MOF / 20% BOF ratio.
 * 
 * Rules:
 * 1. Founder Voice Sovereignty: If the founder explicitly dictates a customer win / case study, honor BOF.
 * 2. Consecutive BOF Prevention: If the previous post was BOF, NEVER suggest another BOF (prevents pitch fatigue).
 * 3. Deficit Compensation: Prioritizes the category furthest below its target ratio (e.g. MOF carousels if authority is lagging).
 */
export async function recommendNextFunnelStage(
  userId: string,
  options?: { explicitPrompt?: string; forceStage?: FunnelStage }
): Promise<FunnelRecommendation> {
  const explicitPrompt = (options?.explicitPrompt || '').toLowerCase();

  // Rule 1: Founder Voice Sovereignty
  if (options?.forceStage) {
    return {
      recommendedStage: options.forceStage,
      reason: `Manually forced stage: ${options.forceStage}`,
      isConsecutiveBofPrevented: false,
      currentPercentages: { tof: 0, mof: 0, bof: 0 },
      recommendedArchetype: options.forceStage === 'BOF' ? PostArchetype.CASE_STUDY : options.forceStage === 'MOF' ? PostArchetype.PLAYBOOK : PostArchetype.CONTRARIAN,
      recommendedMediaType: options.forceStage === 'MOF' ? MediaType.CAROUSEL_PDF : MediaType.NONE,
    };
  }

  const hasExplicitBofIntent =
    explicitPrompt.includes('case study') ||
    explicitPrompt.includes('customer story') ||
    explicitPrompt.includes('client win') ||
    explicitPrompt.includes('closed') ||
    explicitPrompt.includes('migrated from');

  if (hasExplicitBofIntent) {
    return {
      recommendedStage: 'BOF',
      reason: 'Founder explicit audio/topic intent: Customer case study or pipeline story requested.',
      isConsecutiveBofPrevented: false,
      currentPercentages: { tof: 0, mof: 0, bof: 0 },
      recommendedArchetype: PostArchetype.CASE_STUDY,
      recommendedMediaType: MediaType.NONE,
    };
  }

  // Inspect last post and historical distribution
  const lastPost = await prisma.post.findFirst({
    where: {
      userId,
      status: { in: ['PUBLISHED', 'APPROVED', 'PENDING_APPROVAL'] },
    },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      funnelStage: true,
      selectedArchetype: true,
      mediaType: true,
      finalText: true,
    },
  });

  const lastPostStage = lastPost
    ? lastPost.funnelStage ||
      classifyPostFunnelStage({
        archetype: lastPost.selectedArchetype,
        mediaType: lastPost.mediaType,
        finalText: lastPost.finalText,
      })
    : null;

  const distribution = await calculateFunnelDistribution(userId, 10);
  const { percentages } = distribution;

  // Rule 2: Consecutive BOF Prevention
  let isConsecutiveBofPrevented = false;
  const isBofBlocked = lastPostStage === 'BOF';

  if (isBofBlocked) {
    isConsecutiveBofPrevented = true;
  }

  // Rule 3: Deficit Compensation to maintain 40 / 40 / 20
  // Target: TOF 40%, MOF 40%, BOF 20%
  let recommendedStage: FunnelStage = 'TOF';
  let reason = '';

  if (distribution.total === 0) {
    // Brand new user: Kick off with high-reach Contrarian TOF
    recommendedStage = 'TOF';
    reason = 'Initial post: Establishing reach and contrarian positioning (40% TOF target).';
  } else if (isBofBlocked) {
    // If BOF blocked, choose between MOF and TOF based on which is lower
    if (percentages.mof <= percentages.tof) {
      recommendedStage = 'MOF';
      reason = 'Consecutive BOF blocked to prevent audience pitch fatigue. Prioritizing authority carousel (40% MOF target).';
    } else {
      recommendedStage = 'TOF';
      reason = 'Consecutive BOF blocked to prevent audience pitch fatigue. Prioritizing reach & founder story (40% TOF target).';
    }
  } else {
    // Normal balancing logic
    const tofDeficit = 40 - percentages.tof;
    const mofDeficit = 40 - percentages.mof;
    const bofDeficit = 20 - percentages.bof;

    if (bofDeficit > 10 && !isBofBlocked) {
      recommendedStage = 'BOF';
      reason = `Pipeline deficit detected (${percentages.bof}% vs 20% target). Generating case study / conversion drop.`;
    } else if (mofDeficit >= tofDeficit) {
      recommendedStage = 'MOF';
      reason = `Authority deficit detected (${percentages.mof}% vs 40% target). Prioritizing 5-slide PDF carousel playbook.`;
    } else {
      recommendedStage = 'TOF';
      reason = `Reach deficit detected (${percentages.tof}% vs 40% target). Prioritizing contrarian viral hook.`;
    }
  }

  // Map recommended stage to archetype & media
  let recommendedArchetype: PostArchetype = PostArchetype.CONTRARIAN;
  let recommendedMediaType: MediaType = MediaType.NONE;

  if (recommendedStage === 'MOF') {
    recommendedArchetype = PostArchetype.PLAYBOOK;
    recommendedMediaType = MediaType.CAROUSEL_PDF;
  } else if (recommendedStage === 'BOF') {
    recommendedArchetype = PostArchetype.CASE_STUDY;
    recommendedMediaType = MediaType.IMAGE_PNG;
  } else {
    recommendedArchetype = PostArchetype.CONTRARIAN;
    recommendedMediaType = MediaType.NONE;
  }

  return {
    recommendedStage,
    reason,
    isConsecutiveBofPrevented,
    currentPercentages: percentages,
    recommendedArchetype,
    recommendedMediaType,
  };
}

/**
 * Returns UI metadata for rendering badges in the Dashboard & Review Queue.
 */
export function getFunnelBadgeMeta(stage: FunnelStage | string | null | undefined): {
  label: string;
  badgeText: string;
  className: string;
  icon: string;
  description: string;
} {
  switch (stage) {
    case 'MOF':
      return {
        label: 'MOF • Authority',
        badgeText: 'MOF (Authority & Saves)',
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
        icon: '🧠',
        description: 'Middle of Funnel: 5-Slide Carousel / Tactical SOP for saves & authority.',
      };
    case 'BOF':
      return {
        label: 'BOF • Pipeline',
        badgeText: 'BOF (Pipeline & Inbounds)',
        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
        icon: '💰',
        description: 'Bottom of Funnel: Customer case study / teardown driving architecture calls.',
      };
    case 'TOF':
    default:
      return {
        label: 'TOF • Reach',
        badgeText: 'TOF (Reach & Growth)',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
        icon: '📢',
        description: 'Top of Funnel: Contrarian lesson / founder story for broad reach.',
      };
  }
}
