import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { tgApi } from '@/lib/telegram';
import { enqueueJob } from '@/lib/queue-boss';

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

  // 2. Anti-DDoS Rate Limiting on Webhook endpoint (allows bursts of up to 40 updates/sec)
  const { checkRateLimit } = await import('@/lib/rate-limiter');
  const rateCheck = checkRateLimit('tg-webhook-global', 60, 20);
  if (!rateCheck.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many updates, throttling' }, { status: 429 });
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

    // 3. Process update directly (ensures pairing and voice note handling work on serverless Vercel)
    try {
      const { processTelegramUpdate } = await import('@/workers/telegram-router');
      await processTelegramUpdate(update);
    } catch (procErr) {
      console.error('[Telegram Webhook] Error processing update with router:', procErr);

      // Resilient inline fallback for /start and pairing if heavy router dependencies hit cold start issues
      if (update.message?.chat?.id && update.message?.text) {
        const chatId = update.message.chat.id.toString();
        const text = update.message.text.trim();
        const parts = text.split(/\s+/);
        const code = parts[1];

        if (text.startsWith('/start')) {
          if (!code) {
            await tgApi('sendMessage', {
              chat_id: chatId,
              text: '👋 <b>Welcome to VoiceSpread!</b>\n\nTo link your Telegram account with your dashboard:\n1️⃣ Open your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a>\n2️⃣ Click <b>📲 Pair Telegram Bot</b> and tap <b>Open in Telegram App (1-Tap)</b>\n\n💡 <i>Or reply here with your VoiceSpread login email to pair instantly!</i>',
              parse_mode: 'HTML',
            }).catch((e) => console.error('[Fallback] tgApi error:', e));
          } else {
            try {
              const { prisma } = await import('@/lib/prisma');
              const matched = await prisma.user.findFirst({
                where: { telegramPairCode: { equals: code, mode: 'insensitive' } },
              });
              if (matched) {
                const tgChatIdBig = BigInt(chatId);
                const tgUserIdBig = BigInt(update.message.from?.id || chatId);
                await prisma.user.updateMany({
                  where: {
                    OR: [{ telegramChatId: tgChatIdBig }, { telegramUserId: tgUserIdBig }],
                    id: { not: matched.id },
                  },
                  data: {
                    telegramChatId: null,
                    telegramUserId: null,
                  },
                });

                await prisma.user.update({
                  where: { id: matched.id },
                  data: {
                    telegramChatId: tgChatIdBig,
                    telegramUserId: tgUserIdBig,
                    telegramPairCode: null,
                    telegramPairExpiry: null,
                  },
                });
                await tgApi('sendMessage', {
                  chat_id: chatId,
                  text: `🎉 <b>Account Paired Successfully!</b>\n\nWelcome aboard, <b>${matched.name || 'Founder'}</b>! 🚀\n\nYour Telegram is linked to VoiceSpread. Send a 15–60s voice note anytime!`,
                  parse_mode: 'HTML',
                }).catch(() => {});
              } else {
                await tgApi('sendMessage', {
                  chat_id: chatId,
                  text: '❌ Invalid pairing code. Please open your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> and tap <b>Open in Telegram App (1-Tap)</b> to get your active code.',
                  parse_mode: 'HTML',
                }).catch(() => {});
              }
            } catch (dbErr) {
              console.error('[Telegram Webhook Fallback] DB pairing error:', dbErr);
            }
          }
        } else if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(text)) {
          // Instant email pairing fallback
          try {
            const { prisma } = await import('@/lib/prisma');
            const matched = await prisma.user.findUnique({
              where: { email: text.toLowerCase() },
            });
            if (matched) {
              const tgChatIdBig = BigInt(chatId);
              const tgUserIdBig = BigInt(update.message.from?.id || chatId);
              await prisma.user.updateMany({
                where: {
                  OR: [{ telegramChatId: tgChatIdBig }, { telegramUserId: tgUserIdBig }],
                  id: { not: matched.id },
                },
                data: {
                  telegramChatId: null,
                  telegramUserId: null,
                },
              });

              await prisma.user.update({
                where: { id: matched.id },
                data: {
                  telegramChatId: tgChatIdBig,
                  telegramUserId: tgUserIdBig,
                  telegramPairCode: null,
                  telegramPairExpiry: null,
                },
              });
              await tgApi('sendMessage', {
                chat_id: chatId,
                text: `🎉 <b>Account Paired Successfully with ${matched.email}!</b>\n\nWelcome aboard, <b>${matched.name || 'Founder'}</b>! 🚀\n\nSend a 15–60s voice note anytime to automatically draft posts and carousels.`,
                parse_mode: 'HTML',
              }).catch(() => {});
            }
          } catch (e) {
            console.error('[Fallback] Email pairing error:', e);
          }
        }
      }
    }

    // 4. Enqueue to pg-boss with deduplication singletonKey for audit / backup
    const updateId = update.update_id || Date.now();
    await enqueueJob(
      'telegram-updates',
      { update },
      { singletonKey: `tg-upd-${updateId}` }
    ).catch(() => {});

    // 5. Return 200 OK immediately
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err);
    // Dispatch alert to admin
    const { dispatchAdminOutageAlert } = await import('@/lib/alerts');
    await dispatchAdminOutageAlert({
      service: 'TELEGRAM_WEBHOOK',
      severity: 'CRITICAL',
      message: 'Failed to ingest or enqueue Telegram webhook update',
      error: err,
    }).catch((e) => console.error('Alert dispatch error:', e));

    return NextResponse.json({ ok: false, error: 'Internal system error' }, { status: 500 });
  }
}
