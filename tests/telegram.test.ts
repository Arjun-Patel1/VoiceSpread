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

  it('should validate logo placement callback_data within Telegram 64-byte limit', () => {
    expect(validateCallbackData('set_logo_pos:TOP_LEFT')).toBe(true);
    expect(validateCallbackData('set_logo_pos:TOP_RIGHT')).toBe(true);
    expect(validateCallbackData('set_logo_pos:BOTTOM_RIGHT')).toBe(true);
  });

  it('should validate regional selection and festive callback_data within 64-byte limit', () => {
    expect(validateCallbackData('set_region:INDIA')).toBe(true);
    expect(validateCallbackData('set_region:USA')).toBe(true);
    expect(validateCallbackData('set_region:CANADA')).toBe(true);
    expect(validateCallbackData('set_region:UK')).toBe(true);
    expect(validateCallbackData('set_region:GLOBAL')).toBe(true);
    expect(validateCallbackData('view_holidays')).toBe(true);
    expect(validateCallbackData('draft_festive')).toBe(true);
    expect(validateCallbackData('draft_festive:custom_1234567890')).toBe(true);
  });

  it('should validate AI image and Satori card toggle callback_data within 64-byte limit', () => {
    expect(validateCallbackData('ai_img:clz1234567890abcdef123456')).toBe(true);
    expect(validateCallbackData('satori_img:clz1234567890abcdef123456')).toBe(true);
    expect(validateCallbackData('re_img:clz1234567890abcdef123456')).toBe(true);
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

  it('should canonicalize common phonetic drifts from Whisper for founder entities', async () => {
    const { canonicalizeTranscriptionEntities } = await import('@/workers/telegram-router');
    const input = 'We moved from Superbase to Supabase with PgBoss, a p-bills, and PostHog.';
    const cleaned = canonicalizeTranscriptionEntities(input);
    expect(cleaned).toContain('Supabase');
    expect(cleaned).toContain('pg-boss');
    expect(cleaned).toContain('API bills');
    expect(cleaned).toContain('PostHog');
  });

  it('should gracefully handle downloadTelegramFile with dummy token', async () => {
    const { downloadTelegramFile } = await import('@/lib/telegram');
    const result = await downloadTelegramFile('dummy_file_id');
    expect(result).toBeNull();
  });
});
