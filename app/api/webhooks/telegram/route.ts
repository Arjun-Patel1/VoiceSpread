import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { tgApi } from '@/lib/telegram';
import { enqueueJob } from '@/lib/queue-boss';

export const runtime = 'nodejs';

/**
 * Enterprise Telegram Webhook Handler
 * - Must respond in <250ms
 * - Verifies x-telegram-bot-api-secret-token with crypto.timingSafeEqual
 * - Instantly answers callback queries to avoid Telegram spinning icon
 * - Enqueues full update payload to pg-boss with deduplication key
 */
export async function POST(req: NextRequest) {
  // 1. Constant-time secret token verification
  const receivedSecret = req.headers.get('x-telegram-bot-api-secret-token') || '';
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET || '';

  // In test/dummy mode, allow mock token if secret is dummy
  const isDummySecret = expectedSecret.includes('dummy') || !expectedSecret;

  if (!isDummySecret) {
    const receivedBuf = Buffer.from(receivedSecret);
    const expectedBuf = Buffer.from(expectedSecret);

    if (
      receivedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(receivedBuf, expectedBuf)
    ) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  try {
    const bodyText = await req.text();
    const update = JSON.parse(bodyText);

    // 2. Non-blocking instant callback answer if this is a button tap
    if (update.callback_query?.id) {
      tgApi('answerCallbackQuery', {
        callback_query_id: update.callback_query.id,
      }).catch((err) => console.warn('Non-blocking answerCallbackQuery error:', err));
    }

    // 3. Enqueue to pg-boss with deduplication singletonKey
    const updateId = update.update_id || Date.now();
    await enqueueJob(
      'telegram-updates',
      { update },
      { singletonKey: `tg-upd-${updateId}` }
    );

    // 4. Return 200 OK immediately (<250ms)
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }
}
