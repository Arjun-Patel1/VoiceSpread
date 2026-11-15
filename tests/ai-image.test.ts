import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  detectOccasion,
  shouldTriggerAiImage,
  convertPostToAiImagePrompt,
  generateCustomAiImage,
} from '@/lib/ai-image';
import { buildApprovalKeyboard } from '@/lib/telegram';

describe('Dual-Provider AI Image Engine (Pollinations & Cloudflare)', () => {
  describe('Occasion Detection & Auto-Trigger Rules', () => {
    it('should detect holidays, festivals, and milestones from text', () => {
      expect(detectOccasion('Wishing all our customers a Happy Diwali and prosperous year ahead')).toContain('Diwali');
      expect(detectOccasion('Reflecting on our journey this Christmas and holiday break')).toContain('Christmas');
      expect(detectOccasion('Today is our official Launch Day after 6 months of stealth')).toContain('Launch Day');
      expect(detectOccasion('Excited to announce our $2M Seed Round funding')).toContain('Funding');
      expect(detectOccasion('Pure technical post on Postgres connection pooling and indexing')).toBeUndefined();
    });

    it('should auto-trigger AI_ART on special occasions, Wednesday pattern interrupt, or user fatigue', () => {
      // 1. Special occasion always triggers AI_ART
      expect(
        shouldTriggerAiImage({
          text: 'Celebrating Diwali with the team',
          dayOfWeek: 1, // Monday
          consecutiveSatoriCount: 0,
        })
      ).toBe(true);

      // 2. Wednesday ("Purple Cow / Story" day) triggers AI_ART
      expect(
        shouldTriggerAiImage({
          text: 'Normal architectural tech post',
          dayOfWeek: 3, // Wednesday
          consecutiveSatoriCount: 1,
        })
      ).toBe(true);

      // 3. 6 consecutive Satori posts triggers editorial visual break
      expect(
        shouldTriggerAiImage({
          text: 'Normal architectural tech post',
          dayOfWeek: 2, // Tuesday
          consecutiveSatoriCount: 6,
        })
      ).toBe(true);

      // 4. Default 85% case stays Satori
      expect(
        shouldTriggerAiImage({
          text: 'Normal architectural tech post',
          dayOfWeek: 2, // Tuesday
          consecutiveSatoriCount: 2,
        })
      ).toBe(false);
    });
  });

  describe('Flux Prompt Synthesis', () => {
    it('should synthesize a high-end B2B editorial illustration prompt with clean negative space and no text', async () => {
      const prompt = await convertPostToAiImagePrompt(
        'Building scalable distributed systems requires disciplined modular boundaries instead of premature microservices.'
      );

      expect(prompt).toBeDefined();
      expect(prompt.length).toBeGreaterThan(20);
      expect(prompt.toLowerCase()).toMatch(/obsidian|midnight|aluminum|macro|monolith|studio|lens/);
    });

    it('should incorporate warm festive gold tones when a festival or milestone is specified', async () => {
      const festivePrompt = await convertPostToAiImagePrompt(
        'Reflecting on our journey this Diwali season with deep gratitude to our early customer champions.',
        'Happy Diwali (Festival of Lights)'
      );

      expect(festivePrompt).toBeDefined();
      expect(festivePrompt.toLowerCase()).toMatch(/gold|festive|amber|candlelight|diya/);
    });
  });

  describe('Telegram Visual Engine Inline Keyboard', () => {
    it('should render both [🎨 Generate AI Image] and [🎴 Use Satori Card] in the inline keyboard', () => {
      const keyboard = buildApprovalKeyboard('test_post_123', 'A', 'CAROUSEL_PDF');

      const flatButtons = keyboard.flat();
      const aiBtn = flatButtons.find((b) => b.callback_data === 'ai_img:test_post_123');
      const satoriBtn = flatButtons.find((b) => b.callback_data === 'satori_img:test_post_123');

      expect(aiBtn).toBeDefined();
      expect(aiBtn?.text).toContain('Generate AI Image');

      expect(satoriBtn).toBeDefined();
      expect(satoriBtn?.text).toContain('Satori Card');
    });

    it('should highlight active visual mode with radio indicator', () => {
      const satoriActive = buildApprovalKeyboard('post_999', 'A', 'CAROUSEL_PDF');
      const satoriActiveBtn = satoriActive.flat().find((b) => b.callback_data === 'satori_img:post_999');
      expect(satoriActiveBtn?.text).toContain('🔘');

      const aiActive = buildApprovalKeyboard('post_999', 'A', 'IMAGE_PNG');
      const aiActiveBtn = aiActive.flat().find((b) => b.callback_data === 'ai_img:post_999');
      expect(aiActiveBtn?.text).toContain('🔘');
    });
  });

  describe('Full AI Image Generation Pipeline', () => {
    it('should generate an AI image and upload to storage returning a public URL', async () => {
      const publicUrl = await generateCustomAiImage(
        'Simplicity beats premature abstraction every single time in early-stage engineering.',
        'test_post_ai_engine_123'
      );

      expect(publicUrl).toBeDefined();
      expect(typeof publicUrl).toBe('string');
      expect(publicUrl.length).toBeGreaterThan(10);
      expect(publicUrl).toMatch(/^https?:\/\//);
    });
  });
});

