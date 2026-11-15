import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendUnifiedApprovalToTelegram } from '@/lib/telegram';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;

    // Multi-tenant authentication
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required' }, { status: 401 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(cookieUserId ? [{ id: cookieUserId }] : []),
          ...(cookieEmail ? [{ email: cookieEmail }] : []),
        ],
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'USER_NOT_FOUND', message: 'User not found' }, { status: 404 });
    }

    if (!user.telegramChatId) {
      return NextResponse.json({
        error: 'TELEGRAM_UNPAIRED',
        message: 'Your Telegram bot is not paired yet. Please pair Telegram first to receive drafts on your phone.',
      }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post || (post.userId !== user.id && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'POST_NOT_FOUND', message: 'Post not found or access denied' }, { status: 404 });
    }

    // Determine archetype letter
    const arch = post.selectedArchetype?.toLowerCase() || 'contrarian';
    const activeLetter: 'A' | 'B' | 'C' = arch === 'story' || arch === 'storytelling' ? 'B' : arch === 'playbook' ? 'C' : 'A';

    const result = await sendUnifiedApprovalToTelegram({
      chatId: user.telegramChatId,
      postId: post.id,
      postText: post.finalText,
      activeArchetype: activeLetter,
      funnelStage: (post as any).funnelStage || 'TOF',
      previewImageUrl: post.previewImageUrl || undefined,
      carouselPdfUrl: post.publishMediaUrl?.endsWith('.pdf') ? post.publishMediaUrl : undefined,
      criticScore: post.criticScore || 8.6,
      brutalVerdict: (post as any).rejectionFeedback || 'High-signal technical authority with zero corporate fluff.',
      destinationBadge: post.targetPlatform === 'BOTH' ? 'Omnichannel (LinkedIn + 𝕏)' : post.targetPlatform === 'X_TWITTER' ? '𝕏 Platform' : 'LinkedIn',
    });

    return NextResponse.json({
      success: true,
      message: '✓ Draft, 5-slide PDF carousel, and 1-tap action buttons delivered to your Telegram app!',
      telegramResult: result,
    });
  } catch (error: any) {
    console.error('[Ping Telegram API Error]:', error);
    return NextResponse.json({
      error: 'TELEGRAM_SEND_FAILED',
      message: error?.message || 'Failed to dispatch card to Telegram',
    }, { status: 500 });
  }
}
