import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recordFounderEditAndLearn } from '@/lib/agents/learning-loop';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const { editedText, firstCommentText } = await req.json();

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const originalText = post.finalText;

    // 1. Update post with human edited version
    await prisma.post.update({
      where: { id: postId },
      data: {
        finalText: editedText,
        firstCommentText: firstCommentText || post.firstCommentText,
      },
    });

    // 2. Run Levenshtein learning loop agent
    const learningResult = await recordFounderEditAndLearn({
      userId: post.userId,
      postId,
      originalText,
      editedText,
    });

    return NextResponse.json({
      success: true,
      learning: learningResult,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
