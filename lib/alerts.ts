import { prisma } from '@/lib/prisma';
import { tgApi } from '@/lib/telegram';

export interface AlertPayload {
  service: 'TELEGRAM_WEBHOOK' | 'LINKEDIN_API' | 'DATABASE' | 'AI_PROVIDER' | 'STORAGE_R2' | 'SYSTEM';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  error?: unknown;
  userId?: string;
  userChatId?: string | number | bigint;
}

/**
 * Notifies the end-user with a friendly degradation/maintenance message.
 */
export async function notifyUserGracefulDegradation(chatId: string | number | bigint, customMessage?: string) {
  try {
    const text = customMessage || 
      '🔧 <b>System Notice: Temporary Maintenance</b>\n\nOur generation engine is currently undergoing a brief tune-up or external provider reset. Your draft or voice note is safely saved and will be processed shortly. We apologize for the wait!';
    
    await tgApi('sendMessage', {
      chat_id: typeof chatId === 'bigint' ? chatId.toString() : chatId,
      text,
      parse_mode: 'HTML',
    });
  } catch (err) {
    console.error('[Alerts] Failed to send graceful degradation notice to user:', err);
  }
}

/**
 * Dispatches an instant administrator outage alert to the founder's Telegram and records it in the database.
 */
export async function dispatchAdminOutageAlert(payload: AlertPayload): Promise<void> {
  const { service, severity, message, error, userId, userChatId } = payload;
  const stack = error instanceof Error ? error.stack : (error ? String(error) : undefined);
  const adminChatId = process.env.ADMIN_TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID;

  console.error(`🚨 [SaaS Outage Alert] [${severity}] [${service}]: ${message}`, stack || '');

  // 1. Record Alert in Database
  try {
    await prisma.systemAlert.create({
      data: {
        service,
        severity,
        message,
        stackTrace: stack ? stack.slice(0, 1500) : null,
        userId: userId || null,
        notifiedAt: new Date(),
      },
    });
  } catch (dbErr) {
    console.error('[Alerts] Could not record alert to database:', dbErr);
  }

  // 2. Dispatch urgent Telegram push notification to Admin
  if (adminChatId) {
    try {
      const alertText = 
        `🚨 <b>CRITICAL SAAS ALERT: Issue Detected!</b>\n\n` +
        `• <b>Service:</b> <code>${service}</code>\n` +
        `• <b>Severity:</b> <b>${severity}</b>\n` +
        `• <b>Message:</b> ${message}\n` +
        (userChatId ? `• <b>Affected User Chat:</b> <code>${userChatId}</code>\n` : '') +
        (stack ? `\n<pre>${stack.slice(0, 300)}</pre>` : '');

      await tgApi('sendMessage', {
        chat_id: adminChatId,
        text: alertText,
        parse_mode: 'HTML',
      });
    } catch (tgErr) {
      console.error('[Alerts] Failed to dispatch admin alert to Telegram:', tgErr);
    }
  }

  // 3. Send friendly reassurance to the impacted user if their chatId is provided
  if (userChatId) {
    await notifyUserGracefulDegradation(userChatId);
  }
}

/**
 * Dispatches an instant, high-priority publishing failure alert to both the impacted founder and admin.
 * Provides transparent reasoning and a direct 1-tap retry link in Telegram and dashboard.
 */
export async function notifyPublishFailureAlert(params: {
  userId: string;
  postId: string;
  service: 'LINKEDIN_PUBLISHER' | 'X_PUBLISHER';
  error: unknown;
  headline?: string;
  userChatId?: string | number | bigint;
}): Promise<void> {
  const { userId, postId, service, error, headline = 'Your scheduled post', userChatId } = params;
  const rawMsg = error instanceof Error ? error.message : String(error);
  const cleanReason = rawMsg.slice(0, 300);
  const stack = error instanceof Error ? error.stack : undefined;
  const adminChatId = process.env.ADMIN_TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID;
  const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://voicespread.com';

  console.error(`🚨 [Publish Failure Alert] [${service}] [Post: ${postId}]: ${rawMsg}`);

  // 1. Record CRITICAL system alert in database linked to user
  try {
    await prisma.systemAlert.create({
      data: {
        service,
        severity: 'CRITICAL',
        message: `Failed to publish post "${headline.slice(0, 80)}" to ${service === 'LINKEDIN_PUBLISHER' ? 'LinkedIn' : '𝕏'}: ${cleanReason}`,
        stackTrace: stack ? stack.slice(0, 1500) : null,
        userId,
        notifiedAt: new Date(),
      },
    });
  } catch (dbErr) {
    console.error('[Alerts] Could not record publish alert to database:', dbErr);
  }

  // 2. Alert the paying founder immediately on Telegram
  if (userChatId) {
    try {
      const platformName = service === 'LINKEDIN_PUBLISHER' ? 'LinkedIn' : '𝕏 (Twitter)';
      const founderAlertText =
        `⚠️ <b>Publishing Issue: Post Missed ${platformName} Drop</b>\n\n` +
        `Your scheduled post <i>"${headline.slice(0, 70)}"</i> could not be published.\n\n` +
        `<b>Failure Reason:</b>\n<code>${cleanReason}</code>\n\n` +
        `🔒 <i>Your post content and media are safely saved. You can retry with 1 tap or edit your connection below:</i>`;

      await tgApi('sendMessage', {
        chat_id: typeof userChatId === 'bigint' ? userChatId.toString() : userChatId,
        text: founderAlertText,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🔄 Retry Publish Now', callback_data: `retry_publish_${postId}` },
              { text: '🌐 Open Web Dashboard', url: `${appBaseUrl}/dashboard` }
            ]
          ]
        }
      });
    } catch (tgErr) {
      console.error('[Alerts] Failed to send Telegram alert to founder:', tgErr);
    }
  }

  // 3. Alert Admin Telegram channel
  if (adminChatId) {
    try {
      const adminAlertText =
        `🚨 <b>FOUNDER PUBLISH FAILURE!</b>\n\n` +
        `• <b>User ID:</b> <code>${userId}</code>\n` +
        `• <b>Post ID:</b> <code>${postId}</code>\n` +
        `• <b>Service:</b> <code>${service}</code>\n` +
        `• <b>Headline:</b> ${headline}\n` +
        `• <b>Error:</b> <code>${cleanReason}</code>`;

      await tgApi('sendMessage', {
        chat_id: adminChatId,
        text: adminAlertText,
        parse_mode: 'HTML',
      });
    } catch (adminErr) {
      console.error('[Alerts] Failed to send Telegram alert to admin:', adminErr);
    }
  }
}
