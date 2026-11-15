import { NextRequest, NextResponse } from 'next/server';
import { publishXPostOrThread, rollbackPartialXThread } from '@/workers/x-publisher';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { postId, action = 'PUBLISH' } = body;

    if (!postId) {
      return NextResponse.json({ error: 'postId is required' }, { status: 400 });
    }

    if (action === 'ROLLBACK') {
      const deletedCount = await rollbackPartialXThread(postId);
      return NextResponse.json({ success: true, deletedCount });
    }

    const result = await publishXPostOrThread(postId);

    if (!result.success) {
      return NextResponse.json(result, { status: result.rateLimitResetSeconds ? 429 : 500 });
    }

    return NextResponse.json({ success: true, result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('X Publish Error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

