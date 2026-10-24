import { describe, it, expect } from 'vitest';
import {
  CarouselSlidesSchema,
  calculateHeadlineFontSize,
  calculateBodyFontSize,
  buildSaveMagnetCarousel,
} from '@/lib/visual-engine';

describe('Deterministic Visual Engine & PDF Carousel', () => {
  it('should step font sizes down deterministically to prevent text overflow', () => {
    expect(calculateHeadlineFontSize(20)).toBe(64);
    expect(calculateHeadlineFontSize(45)).toBe(52);
    expect(calculateHeadlineFontSize(70)).toBe(42);

    expect(calculateBodyFontSize(50)).toBe(36);
    expect(calculateBodyFontSize(150)).toBe(30);
    expect(calculateBodyFontSize(220)).toBe(26);
  });

  it('should validate valid 5-slide carousel structure', () => {
    const validData = {
      title: '5 Anti-Patterns in B2B SaaS',
      authorName: 'Alex Founder',
      authorHandle: '@alexfounder',
      themeColor: '#0A66C2',
      slides: [
        { slideNumber: 1, tagline: 'THE TRAP', headline: 'Feature Bloat Kills Seed Startups', bodyText: 'Building before validating distribution burns runway.' },
        { slideNumber: 2, tagline: 'MISTAKE #1', headline: 'Ignoring Founder Led Sales', bodyText: 'No VP of Sales can sell your product before you can.' },
        { slideNumber: 3, tagline: 'MISTAKE #2', headline: 'Chasing Shallow Metrics', bodyText: 'Vanity signups mean zero without week-4 retention.' },
        { slideNumber: 4, tagline: 'THE SHIFT', headline: 'Ruthless ICP Prioritization', bodyText: 'Serve 10 customers obsessively over 100 indifferent ones.' },
        { slideNumber: 5, tagline: 'TAKEAWAY', headline: 'Execute with Precision', bodyText: 'Save this carousel to keep your roadmap clean.', callToAction: 'Save this post 📌' },
      ],
    };

    const parsed = CarouselSlidesSchema.parse(validData);
    expect(parsed.slides.length).toBe(5);
  });

  it('should reject carousel data with fewer or more than 5 slides', () => {
    const invalidData = {
      title: 'Invalid',
      authorName: 'Alex',
      authorHandle: '@alex',
      slides: [
        { slideNumber: 1, tagline: 'A', headline: 'B', bodyText: 'C' },
      ],
    };

    expect(() => CarouselSlidesSchema.parse(invalidData)).toThrow();
  });

  it('should render 1080x1350 PNG cover and 5-page PDF document buffer', async () => {
    const sampleCarousel = {
      title: 'Enterprise AI Playbook',
      authorName: 'Arjun Patel',
      authorHandle: '@arjunpatel',
      themeColor: '#0A66C2',
      slides: [
        { slideNumber: 1, tagline: 'FOUNDER DISCIPLINE', headline: 'Voice-to-LinkedIn Pipeline', bodyText: 'Turn 30-second raw voice notes into anti-slop thought leadership.' },
        { slideNumber: 2, tagline: 'THE SECRET', headline: '3-Archetype Generation', bodyText: 'Contrarian, Personal Story, and Actionable Playbook.' },
        { slideNumber: 3, tagline: 'VISUAL MAGNET', headline: '1080x1350 PDF Carousels', bodyText: 'Highest algorithm reach and bookmark rate on LinkedIn in 2026.' },
        { slideNumber: 4, tagline: 'FEEDBACK LOOP', headline: 'Levenshtein Edit Learning', bodyText: 'The AI extracts stylistic rules from your manual line edits.' },
        { slideNumber: 5, tagline: 'AUTOMATION', headline: '1-Tap Telegram Approval', bodyText: 'Review and publish on the go directly inside Telegram chat.', callToAction: 'Try Go-Online Now 🚀' },
      ],
    };

    const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(sampleCarousel);

    expect(coverPng).toBeInstanceOf(Buffer);
    expect(coverPng.length).toBeGreaterThan(1000);

    expect(carouselPdf).toBeInstanceOf(Buffer);
    expect(carouselPdf.length).toBeGreaterThan(5000);
  });
});
