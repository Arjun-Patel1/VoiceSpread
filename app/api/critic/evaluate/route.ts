import { NextRequest, NextResponse } from 'next/server';
import { evaluatePostQualityAndSafety } from '@/lib/agents/critic';

/**
 * POST /api/critic/evaluate
 * Brutal 10+ Year Executive LinkedIn Ghostwriter Review API.
 * Accepts draft post content and returns comprehensive critique, line-by-line roasts,
 * mobile fold diagnosis, viral potential rating, and actionable rewrites.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content, topic, productContext, targetAudience } = body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Post content is required for evaluation.' },
        { status: 400 }
      );
    }

    const evaluation = await evaluatePostQualityAndSafety({
      content: content.trim(),
      topic,
      productContext,
      targetAudience,
    });

    return NextResponse.json({
      success: true,
      evaluation,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[Brutal Review Agent API] Evaluation error:', message);
    return NextResponse.json(
      { error: `Review Agent evaluation failed: ${message}` },
      { status: 500 }
    );
  }
}

