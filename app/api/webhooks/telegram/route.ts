import crypto from 'crypto';
import { NextRequest, NextResponse, after } from 'next/server';
import { tgApi } from '@/lib/telegram';
import { enqueueJob } from '@/lib/queue-boss';

// In-memory deduplication cache for Telegram update IDs to prevent retry loops
const processedUpdateIds = new Set<number>();
const MAX_SEEN_UPDATES = 1000;

function isUpdateDuplicate(updateId?: number): boolean {
  if (!updateId) return false;
  if (processedUpdateIds.has(updateId)) return true;
  processedUpdateIds.add(updateId);
  if (processedUpdateIds.size > MAX_SEEN_UPDATES) {
    const first = processedUpdateIds.values().next().value;
    if (first !== undefined) processedUpdateIds.delete(first);
  }
  return false;
}

/**
 * Enterprise Telegram Webhook Handler
 * - Must respond in <250ms to prevent Telegram's automatic 8-retry storm
 * - Verifies x-telegram-bot-api-secret-token with crypto.timingSafeEqual
 * - Instantly answers callback queries to avoid Telegram spinning icon
 * - Uses Next.js after() to execute long-running AI pipelines without blocking HTTP 200
 * - Deduplicates incoming update_id to prevent runaway duplicate generation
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

    // 3. Deduplication check: drop retries immediately
    if (isUpdateDuplicate(update.update_id)) {
      console.log(`[Telegram Webhook] Dropping duplicate update ${update.update_id}`);
      return NextResponse.json({ ok: true, duplicate: true });
    }

    // 4. Non-blocking instant callback answer if this is a button tap
    if (update.callback_query?.id) {
      tgApi('answerCallbackQuery', {
        callback_query_id: update.callback_query.id,
      }).catch((err) => console.warn('Non-blocking answerCallbackQuery error:', err));
    }

    // 5. Asynchronous Background Execution via Next.js 15/16 after()
    // This returns HTTP 200 OK to Telegram in < 50ms so Telegram NEVER times out or retries,
    // while keeping the serverless instance alive on Vercel until the entire generation completes.
    try {
      after(async () => {
        try {
          const { processTelegramUpdate } = await import('@/workers/telegram-router');
          await processTelegramUpdate(update);
        } catch (procErr) {
          console.error('[Telegram Webhook Background] Error in router:', procErr);

          // Inline fallback for /start and email pairing if router hit any import/cold start failure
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
                }).catch(() => {});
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
                  }
                } catch (dbErr) {
                  console.error('[Telegram Webhook Fallback] DB pairing error:', dbErr);
                }
              }
            } else if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(text)) {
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
      });
    } catch (afterErr) {
      // Fallback: If after() is unavailable, trigger promise in background
      import('@/workers/telegram-router')
        .then(({ processTelegramUpdate }) => processTelegramUpdate(update))
        .catch((err) => console.error('[Telegram Webhook Direct Background Error]:', err));
    }

    // 6. Enqueue to pg-boss with deduplication singletonKey for audit / backup
    const updateId = update.update_id || Date.now();
    enqueueJob(
      'telegram-updates',
      { update },
      { singletonKey: `tg-upd-${updateId}` }
    ).catch(() => {});

    // 7. Return 200 OK immediately (< 100ms)
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ ok: false, error: 'Internal system error' }, { status: 500 });
  }
}
