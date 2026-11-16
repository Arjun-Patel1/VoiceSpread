import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordFounderEditAndLearn } from '@/lib/agents/learning-loop';
import { evaluatePostQualityAndSafety } from '@/lib/agents/critic';
import { parseTweetWeightedLength } from '@/lib/x-text-validator';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            companyLogoUrl: true,
            logoPlacement: true,
            brandBrain: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Enforce strict multi-tenant authorization
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to access editor.' }, { status: 401 });
    }

    if (post.userId !== cookieUserId) {
      const sessionUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(cookieUserId ? [{ id: cookieUserId }] : []),
            ...(cookieEmail ? [{ email: cookieEmail }] : []),
          ],
        },
      });
      if (!sessionUser || (sessionUser.id !== post.userId && sessionUser.role !== 'SUPER_ADMIN')) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not own this post.' }, { status: 403 });
      }
    }

    // Evaluate live Critic score for the active post text
    const criticEvaluation = await evaluatePostQualityAndSafety({
      content: post.finalText || post.versionA,
      topic: post.user.brandBrain?.headline || 'B2B Founder Strategy',
      productContext: post.user.brandBrain?.productContext || undefined,
    });

    return NextResponse.json({
      ...post,
      criticScore: criticEvaluation.totalScore,
      criticBreakdown: criticEvaluation.breakdown,
      criticFeedback: criticEvaluation.feedback,
      safetyPassed: criticEvaluation.safetyPassed,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const body = await req.json();
    const {
      finalText,
      firstCommentText,
      selectedArchetype,
      carouselSlides,
      scheduledAt,
      status,
      targetPlatform,
      linkedinTargetType,
      targetPersona,
      linkedinOrgId,
      xPostType,
      xRootTweet,
      xThreadPosts,
      xMediaUrl,
    } = body;

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Enforce strict multi-tenant authorization
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to edit post.' }, { status: 401 });
    }

    if (post.userId !== cookieUserId) {
      const sessionUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(cookieUserId ? [{ id: cookieUserId }] : []),
            ...(cookieEmail ? [{ email: cookieEmail }] : []),
          ],
        },
      });
      if (!sessionUser || (sessionUser.id !== post.userId && sessionUser.role !== 'SUPER_ADMIN')) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not have permission to edit this post.' }, { status: 403 });
      }
    }

    const originalText = post.finalText;
    let learningResult = null;

    // Run Levenshtein learning loop agent if text was edited
    if (finalText && finalText.trim() !== originalText.trim()) {
      try {
        learningResult = await recordFounderEditAndLearn({
          userId: post.userId,
          postId,
          originalText,
          editedText: finalText,
        });
      } catch (lErr) {
        console.warn('Learning loop warning:', lErr);
      }
    }

    const calculatedXWeight = xRootTweet !== undefined
      ? parseTweetWeightedLength(xRootTweet).weightedLength
      : undefined;

    // Normalize any legacy 'SCHEDULED' status to valid Prisma enum 'APPROVED' with scheduledAt
    const normalizedStatus = status === 'SCHEDULED' ? 'APPROVED' : status;

    const updated = await prisma.post.update({
      where: { id: postId },
      data: {
        ...(finalText !== undefined ? { finalText } : {}),
        ...(firstCommentText !== undefined ? { firstCommentText } : {}),
        ...(selectedArchetype !== undefined ? { selectedArchetype } : {}),
        ...(carouselSlides !== undefined ? { carouselSlides } : {}),
        ...(scheduledAt !== undefined ? { scheduledAt: scheduledAt ? new Date(scheduledAt) : null } : {}),
        ...(status !== undefined ? { status: normalizedStatus } : {}),
        ...(targetPlatform !== undefined ? { targetPlatform } : {}),
        ...(linkedinTargetType !== undefined ? { linkedinTargetType } : {}),
        ...(targetPersona !== undefined ? { targetPersona } : {}),
        ...(linkedinOrgId !== undefined ? { linkedinOrgId } : {}),
        ...(xPostType !== undefined ? { xPostType } : {}),
        ...(xRootTweet !== undefined ? { xRootTweet, xWeightedChars: calculatedXWeight } : {}),
        ...(xThreadPosts !== undefined ? { xThreadPosts } : {}),
        ...(xMediaUrl !== undefined ? { xMediaUrl } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      post: updated,
      learning: learningResult,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  return PATCH(req, { params });
}
