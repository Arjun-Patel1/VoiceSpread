import { describe, it, expect } from 'vitest';
import { escapeHtml, validateCallbackData, sendUnifiedApprovalToTelegram } from '@/lib/telegram';

describe('Enterprise Telegram Formatting & Validation', () => {
  it('should escape HTML sensitive characters correctly', () => {
    const raw = 'Growth & Scale <Launch> "Best Practices"';
    const escaped = escapeHtml(raw);
    expect(escaped).toBe('Growth &amp; Scale &lt;Launch&gt; "Best Practices"');
  });

  it('should enforce the Telegram 64-byte callback_data ceiling', () => {
    const shortCallback = 'ap:clz1234567890abcdef123456';
    expect(validateCallbackData(shortCallback)).toBe(true);

    const longCallback = 'a'.repeat(65);
    expect(validateCallbackData(longCallback)).toBe(false);
  });

  it('should build and send a valid unified approval card in dummy mode', async () => {
    const result = await sendUnifiedApprovalToTelegram({
      chatId: 123456789,
      postId: 'cuid_test_123',
      postText: 'Here is an anti-slop founder post about AI architecture & metrics.',
      activeArchetype: 'A',
      previewImageUrl: 'https://assets.example.com/preview.png',
    });

    expect(result.ok).toBe(true);
    expect(result.message_id).toBeDefined();
  });
});
