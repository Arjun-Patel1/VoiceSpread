import { prisma } from '@/lib/prisma';
import { processTelegramUpdate, TelegramUpdate } from '@/workers/telegram-router';

/**
 * Long-polling runner for Telegram Bot in local development / VPS mode.
 * Fetches updates directly from Telegram Bot API and feeds them to processTelegramUpdate.
 */
let isRunning = false;
let lastUpdateId = 0;

export async function pollTelegramUpdates() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token.includes('dummy')) {
    console.log('[Telegram Poller] Skipped: No valid bot token configured.');
    return;
  }

  if (isRunning) return;
  isRunning = true;
  console.log('[Telegram Poller] Started listening for voice notes & commands...');

  while (isRunning) {
    try {
      const url = `https://api.telegram.org/bot${token}/getUpdates?offset=${lastUpdateId + 1}&timeout=20`;
      const res = await fetch(url);
      if (!res.ok) {
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      const data = await res.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          lastUpdateId = Math.max(lastUpdateId, update.update_id);
          try {
            console.log(`[Telegram Poller] Ingesting update ${update.update_id}...`);
            const result = await processTelegramUpdate(update as TelegramUpdate);
            console.log(`[Telegram Poller] Result for ${update.update_id}:`, result);
          } catch (err) {
            console.error(`[Telegram Poller] Error handling update ${update.update_id}:`, err);
          }
        }
      }
    } catch (err) {
      console.error('[Telegram Poller] Poll loop error:', err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}
