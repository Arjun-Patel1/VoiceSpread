import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml } from '@/lib/telegram';
import { dispatchAdminOutageAlert } from '@/lib/alerts';

export interface TokenWatchdogResult {
  totalChecked: number;
  expiredCount: number;
  expiringSoonCount: number;
  healthyCount: number;
  alertsDispatched: number;
}

/**
 * Scans all users with connected LinkedIn tokens.
 * Warns users when tokens are within 5 days of expiration (60-day OAuth token lifecycle).
 */
export async function runLinkedInTokenWatchdog(): Promise<TokenWatchdogResult> {
  const usersWithLinkedIn = await prisma.user.findMany({
    where: {
      linkedinMemberId: { not: null },
      linkedinAccessToken: { not: null },
    },
    select: {
      id: true,
      name: true,
      email: true,
      telegramChatId: true,
      linkedinMemberId: true,
      linkedinTokenExpiry: true,
    },
  });

  const now = new Date();
  const fiveDaysFromNow = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

  let expiredCount = 0;
  let expiringSoonCount = 0;
  let healthyCount = 0;
  let alertsDispatched = 0;

  for (const user of usersWithLinkedIn) {
    if (!user.linkedinTokenExpiry) {
      // If token expiry is not set, treat as healthy or legacy
      healthyCount++;
      continue;
    }

    const expiryDate = new Date(user.linkedinTokenExpiry);

    // Case 1: Already Expired
    if (expiryDate <= now) {
      expiredCount++;

      // Dispatch alert
      await dispatchAdminOutageAlert({
        service: 'LINKEDIN_API',
        severity: 'CRITICAL',
        message: `LinkedIn token expired for user ${user.name || user.email} (${user.id}). Scheduled posts will fail until re-authenticated.`,
        userId: user.id,
        userChatId: user.telegramChatId || undefined,
      });

      if (user.telegramChatId) {
        try {
          await tgApi('sendMessage', {
            chat_id: user.telegramChatId.toString(),
            text: `⚠️ <b>LinkedIn Connection Expired</b>\n\nYour 60-day LinkedIn publishing token has expired. Scheduled posts cannot be published until re-authenticated.\n\n<i>Please reconnect your profile from the web dashboard:</i>\nhttps://voicespread.com/dashboard`,
            parse_mode: 'HTML',
          });
          alertsDispatched++;
        } catch (tgErr) {
          console.error('[Token Watchdog] Failed sending telegram alert:', tgErr);
        }
      }
      continue;
    }

    // Case 2: Expiring Soon (Within 5 Days)
    if (expiryDate <= fiveDaysFromNow) {
      expiringSoonCount++;
      const daysRemaining = Math.max(1, Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

      await dispatchAdminOutageAlert({
        service: 'LINKEDIN_API',
        severity: 'WARNING',
        message: `LinkedIn token expiring in ${daysRemaining} day(s) for user ${user.name || user.email} (${user.id}).`,
        userId: user.id,
        userChatId: user.telegramChatId || undefined,
      });

      if (user.telegramChatId) {
        try {
          await tgApi('sendMessage', {
            chat_id: user.telegramChatId.toString(),
            text: `⏳ <b>LinkedIn Connection Expiring Soon</b>\n\nYour LinkedIn token expires in <b>${daysRemaining} day(s)</b>. Tap below to refresh your connection with 1 click before scheduled drops are affected:\n\nhttps://voicespread.com/api/auth/linkedin`,
            parse_mode: 'HTML',
          });
          alertsDispatched++;
        } catch (tgErr) {
          console.error('[Token Watchdog] Failed sending telegram alert:', tgErr);
        }
      }
      continue;
    }

    // Case 3: Healthy
    healthyCount++;
  }

  return {
    totalChecked: usersWithLinkedIn.length,
    expiredCount,
    expiringSoonCount,
    healthyCount,
    alertsDispatched,
  };
}

