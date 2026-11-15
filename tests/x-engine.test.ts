import { describe, it, expect, vi } from 'vitest';
import { parseTweetWeightedLength, safelyCompressTweet } from '@/lib/x-text-validator';
import { renderXTerminalCardPng } from '@/lib/visual-engine-x';
import { validateCallbackData, buildApprovalKeyboard } from '@/lib/telegram';

describe('𝕏 (Twitter) Engine - Deterministic Text & Media Validation', () => {
  describe('Twitter-Text Weighted Character Counting', () => {
    it('should count standard ASCII strings as 1 character per glyph', () => {
      const text = 'Production LLM latency is dominated by prefill, not decode.';
      const result = parseTweetWeightedLength(text);
      expect(result.weightedLength).toBe(text.length);
      expect(result.isValid).toBe(true);
      expect(result.remaining).toBe(280 - text.length);
    });

    it('should count URLs strictly as 23 characters regardless of length', () => {
      const longUrl = 'https://voicespread.ai/architecture/breakdown/deep-dive/production-rag-latency-optimization-guide-2026';
      const text = `Read the full architecture teardown here: ${longUrl}`;
      const result = parseTweetWeightedLength(text);

      // Prefix length: "Read the full architecture teardown here: " (42 chars) + URL (23 chars) = 65 chars
      expect(result.weightedLength).toBe(42 + 23);
      expect(result.isValid).toBe(true);
    });

    it('should count emojis as 2 weighted characters each', () => {
      const text = '🧵 🚀 🔥';
      const result = parseTweetWeightedLength(text);
      // 3 emojis * 2 = 6, plus 2 spaces * 1 = 2 -> total 8
      expect(result.weightedLength).toBe(8);
      expect(result.isValid).toBe(true);
    });

    it('should flag text exceeding 280 weighted characters as invalid', () => {
      const longText = 'a'.repeat(281);
      const result = parseTweetWeightedLength(longText);
      expect(result.isValid).toBe(false);
      expect(result.weightedLength).toBe(281);
      expect(result.remaining).toBe(-1);
    });

    it('should compress overflowing text deterministically under 280 chars with ellipsis', () => {
      const overflowingText = 'Production AI systems need deterministic state machines. '.repeat(10);
      const compressed = safelyCompressTweet(overflowingText, 260);
      const validation = parseTweetWeightedLength(compressed);

      expect(validation.isValid).toBe(true);
      expect(validation.weightedLength).toBeLessThanOrEqual(260);
      expect(compressed.endsWith('...')).toBe(true);
    });

    it('should defensively handle object inputs with .content property without throwing TypeError', () => {
      const threadNodeObj = {
        index: 0,
        content: 'Hybrid search + RRF lifts RAG recall from 61% to 94%.',
        status: 'PENDING',
      };
      const result = parseTweetWeightedLength(threadNodeObj);
      expect(result.isValid).toBe(true);
      expect(result.weightedLength).toBe(threadNodeObj.content.length);

      const compressed = safelyCompressTweet(threadNodeObj);
      expect(compressed).toBe(threadNodeObj.content);
    });

    it('should gracefully handle null, undefined, or empty non-string inputs', () => {
      expect(parseTweetWeightedLength(null).weightedLength).toBe(0);
      expect(parseTweetWeightedLength(undefined).weightedLength).toBe(0);
      expect(safelyCompressTweet(null)).toBe('');
      expect(safelyCompressTweet(undefined)).toBe('');
    });
  });

  describe('16:9 Obsidian Satori Terminal Card Renderer', () => {
    it('should render a valid 1200x675 PNG card with PNG magic bytes', async () => {
      const pngBuffer = await renderXTerminalCardPng({
        headline: 'Production RAG: 94% Cache Hit Rate at 42ms p99',
        subtext: 'Why naive cosine vector search fails at scale and how deterministic DAG state machines fix it.',
        tagline: 'AI ARCHITECTURE TEARDOWN',
        authorHandle: '@arjun',
        points: [
          { label: 'STATUS QUO TRAP', text: 'Unbounded agentic loops burn $14k/mo in unbudgeted LLM tokens.', isPositive: false },
          { label: 'PRODUCTION SOP', text: 'Deterministic DAG router with prefix KV-cache reuse yields 42ms p99.', isPositive: true },
        ],
      });

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(1000);

      // PNG Magic Header validation: 0x89 0x50 0x4E 0x47 0x0D 0x0A 0x1A 0x0A
      expect(pngBuffer[0]).toBe(0x89);
      expect(pngBuffer[1]).toBe(0x50); // P
      expect(pngBuffer[2]).toBe(0x4E); // N
      expect(pngBuffer[3]).toBe(0x47); // G
    }, 45000);
  });

  describe('Telegram 64-Byte Callback Data Verification', () => {
    it('should keep all approval callback strings strictly <= 64 bytes for any valid UUID', () => {
      const dummyPostId = 'cm31abc1234567890def12345';
      const keyboard = buildApprovalKeyboard(dummyPostId, 'A', 'CAROUSEL_PDF');

      for (const row of keyboard) {
        for (const button of row) {
          if (button.callback_data) {
            expect(validateCallbackData(button.callback_data)).toBe(true);
            expect(Buffer.byteLength(button.callback_data, 'utf8')).toBeLessThanOrEqual(64);
          }
        }
      }

      // Check specific X and Omnichannel buttons
      const xButton = keyboard.flat().find((b) => b.callback_data?.startsWith('ax:'));
      const bothButton = keyboard.flat().find((b) => b.callback_data?.startsWith('ab:'));
      const linkedInButton = keyboard.flat().find((b) => b.callback_data?.startsWith('ap:'));

      expect(xButton).toBeDefined();
      expect(bothButton).toBeDefined();
      expect(linkedInButton).toBeDefined();

      expect(xButton?.callback_data).toBe(`ax:${dummyPostId}`);
      expect(bothButton?.callback_data).toBe(`ab:${dummyPostId}`);
      expect(linkedInButton?.callback_data).toBe(`ap:${dummyPostId}`);

      expect(Buffer.byteLength(xButton?.callback_data || '', 'utf8')).toBeLessThanOrEqual(32);
      expect(Buffer.byteLength(bothButton?.callback_data || '', 'utf8')).toBeLessThanOrEqual(32);
    });
  });
});

