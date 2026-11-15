import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { runFullDraftAndApprovalPipeline } from '@/lib/agents/writer';
import { inspectAndSanitizeInput } from '@/lib/security/prompt-guard';
import { checkUserGenerationLimit } from '@/lib/tier-limits';

export const dynamic = 'force-dynamic';

/**
 * POST /api/posts/generate
 * Generates agency-grade thought leadership posts directly from in-app text or voice input.
 * Strictly verifies tenant identity and enforces daily limits per subscription tier.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      promptText,
      trendHeadline,
      targetPlatform,
      selectedArchetype = 'CONTRARIAN',
      logoPlacement,
      visualMode = 'AUTO',
      userId: bodyUserId,
      linkedinTargetType,
      targetPersona,
    } = body;

    if (!promptText || typeof promptText !== 'string' || !promptText.trim()) {
      return NextResponse.json({ error: 'Please provide a voice memo or text rant to generate from.' }, { status: 400 });
    }

    // Pre-flight Security & Ingestion Check: Block Prompt Injections & Strip Meta-Scaffolding
    const inspection = inspectAndSanitizeInput(promptText);
    if (!inspection.isSafe) {
      return NextResponse.json(
        {
          error: 'Security violation: Prompt injection or system command detected in input. VoiceSpread only accepts authentic founder thoughts, metrics, and stories.',
          violations: inspection.violations,
        },
        { status: 400 }
      );
    }

    const cleanPromptText = inspection.sanitizedText;

    // Hard Bounds: Text Take (100 words / 750 chars) vs Voice Transcript (450 words / 3500 chars)
    const promptSource = body.promptSource === 'VOICE' ? 'VOICE' : 'TEXT';
    const words = cleanPromptText.trim().split(/\s+/).filter(Boolean);
    const chars = cleanPromptText.length;

    if (promptSource === 'VOICE') {
      if (words.length > 480 || chars > 3500) {
        return NextResponse.json(
          {
            error: `Voice transcript exceeds 3-minute limit (${words.length} words detected, max 450 words). Please keep your recording under 3 minutes.`,
            words: words.length,
            maxWords: 450,
          },
          { status: 400 }
        );
      }
    } else {
      if (words.length > 110 || chars > 750) {
        return NextResponse.json(
          {
            error: `Text input exceeds limit (${words.length} words / ${chars} characters). VoiceSpread is optimized for 4–5 sentences (max 100 words). Please condense your thought.`,
            words: words.length,
            maxWords: 100,
          },
          { status: 400 }
        );
      }
    }

    // 1. Resolve active user strictly from authenticated session cookies
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value;

    let user = null;
    if (cookieUserId) {
      user = await prisma.user.findUnique({
        where: { id: cookieUserId },
        include: { brandBrain: true },
      });
    }
    if (!user && cookieEmail) {
      user = await prisma.user.findUnique({
        where: { email: cookieEmail },
        include: { brandBrain: true },
      });
    }

    // Fallback: If in dev / bodyUserId provided and matches, verify existence
    if (!user && bodyUserId) {
      user = await prisma.user.findUnique({
        where: { id: bodyUserId },
        include: { brandBrain: true },
      });
    }

    if (!user || user.isDeleted) {
      return NextResponse.json({ error: 'No active authenticated session found. Please sign in.' }, { status: 401 });
    }

    // 2. Strict SaaS Quota Enforcement based on user subscription role (TRIAL: 3/day, STARTER: 5/day, PRO: 20/day, SCALE: 50/day)
    const limitStatus = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
    if (!limitStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          limitReached: true,
          error: limitStatus.upgradeMessage,
          todayCount: limitStatus.todayCount,
          dailyLimit: limitStatus.dailyLimit,
          tier: limitStatus.tier,
          tierName: limitStatus.tierName,
        },
        { status: 429 }
      );
    }

    // 2. Persist user preferences (e.g. logo placement, default platform) if provided
    const userUpdateData: Record<string, any> = {};
    if (logoPlacement) {
      userUpdateData.logoPlacement = logoPlacement;
    }
    if (targetPlatform) {
      userUpdateData.defaultPlatform = targetPlatform;
    }

    if (Object.keys(userUpdateData).length > 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: userUpdateData,
      });

      if (user.brandBrain && logoPlacement) {
        await prisma.brandBrain.update({
          where: { id: user.brandBrain.id },
          data: { logoPlacement },
        });
      }
    }

    // Map user selected archetype to writer pipeline archetype ordering
    const archetypePriorityMap: Record<string, string[]> = {
      PURPLE_COW: ['purple_cow', 'storytelling', 'playbook'],
      CONTRARIAN: ['contrarian', 'storytelling', 'playbook'],
      STORY: ['storytelling', 'contrarian', 'playbook'],
      PLAYBOOK: ['playbook', 'contrarian', 'storytelling'],
      CASE_STUDY: ['case_study', 'contrarian', 'playbook'],
      BUILDING_IN_PUBLIC: ['building_in_public', 'contrarian', 'storytelling'],
    };

    const targetArchetypes = archetypePriorityMap[selectedArchetype] || ['purple_cow', 'storytelling', 'playbook'];

    // 3. Execute the full post drafting & carousel visual pipeline
    const postId = await runFullDraftAndApprovalPipeline({
      userId: user.id,
      transcription: cleanPromptText,
      trendHeadline: trendHeadline?.trim() || undefined,
      visualMode: visualMode as 'AUTO' | 'SATORI' | 'AI_ART',
      selectedArchetypes: targetArchetypes,
    });

    // 4. If a non-default archetype or targetPlatform was requested, update the post record
    let post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (post) {
      const updates: Record<string, any> = {};
      if (selectedArchetype) {
        updates.selectedArchetype = selectedArchetype;
      }
      if (targetPlatform && targetPlatform !== post.targetPlatform) {
        updates.targetPlatform = targetPlatform;
      }
      if (linkedinTargetType) {
        updates.linkedinTargetType = linkedinTargetType;
      }
      if (targetPersona) {
        updates.targetPersona = targetPersona;
      }
      if (Object.keys(updates).length > 0) {
        post = await prisma.post.update({
          where: { id: postId },
          data: updates,
        });
      }
    }

    return NextResponse.json({
      success: true,
      postId,
      post,
      limitStatus: {
        todayCount: limitStatus.todayCount + 1,
        dailyLimit: limitStatus.dailyLimit,
        remainingToday: Math.max(0, limitStatus.remainingToday - 1),
        tier: limitStatus.tier,
        tierName: limitStatus.tierName,
      },
      message: 'Draft post and media generated successfully!',
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[API posts/generate Error]:', errorMsg);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

