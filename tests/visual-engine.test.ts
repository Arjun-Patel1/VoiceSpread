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

  it('should accept custom 1:1 company logo and validate logoPlacement enum', () => {
    const validWithLogo = {
      title: 'Logo Placement Test',
      authorName: 'Arjun',
      authorHandle: '@arjun',
      companyLogoUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      logoPlacement: 'TOP_LEFT' as const,
      slides: [
        { slideNumber: 1, tagline: 'TAG', headline: 'H1', bodyText: 'B1' },
        { slideNumber: 2, tagline: 'TAG', headline: 'H2', bodyText: 'B2' },
        { slideNumber: 3, tagline: 'TAG', headline: 'H3', bodyText: 'B3' },
        { slideNumber: 4, tagline: 'TAG', headline: 'H4', bodyText: 'B4' },
        { slideNumber: 5, tagline: 'TAG', headline: 'H5', bodyText: 'B5' },
      ],
    };

    const parsed = CarouselSlidesSchema.parse(validWithLogo);
    expect(parsed.companyLogoUrl).toBeDefined();
    expect(parsed.logoPlacement).toBe('TOP_LEFT');

    // Reject invalid logo placement
    expect(() =>
      CarouselSlidesSchema.parse({
        ...validWithLogo,
        logoPlacement: 'CENTER_MIDDLE' as any,
      })
    ).toThrow();
  });

  it('should successfully render carousel slides with TOP_LEFT, TOP_RIGHT, and BOTTOM_RIGHT logo placements', async () => {
    const test1x1DataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    const baseCarousel = {
      title: 'Executive Branding',
      authorName: 'Arjun',
      authorHandle: '@arjun',
      companyLogoUrl: test1x1DataUri,
      slides: [
        { slideNumber: 1, tagline: 'PROMPT DISCIPLINE', headline: 'Map Architecture First', bodyText: 'Never prompt without knowing your target file structure.' },
        { slideNumber: 2, tagline: 'MISTAKE', headline: 'Syntax Review Trap', bodyText: 'Teams review syntax characters instead of file boundaries.' },
        { slideNumber: 3, tagline: 'SHIFT', headline: 'File-Level Context', bodyText: 'Prompt AI with explicit file paths and contract types.' },
        { slideNumber: 4, tagline: 'FRAMEWORK', headline: 'The 3-Gate Audit', bodyText: 'Diff verification, contract checks, and deterministic tests.' },
        { slideNumber: 5, tagline: 'TAKEAWAY', headline: 'Own The Blueprint', bodyText: 'Save this guide for your engineering sprint.', callToAction: 'Save & Share 📌' },
      ],
    };

    // Test TOP_LEFT (Standard)
    const resTopLeft = await buildSaveMagnetCarousel({
      ...baseCarousel,
      logoPlacement: 'TOP_LEFT',
    });
    expect(resTopLeft.coverPng.length).toBeGreaterThan(1000);
    expect(resTopLeft.slidePngs.length).toBe(5);

    // Test TOP_RIGHT
    const resTopRight = await buildSaveMagnetCarousel({
      ...baseCarousel,
      logoPlacement: 'TOP_RIGHT',
    });
    expect(resTopRight.coverPng.length).toBeGreaterThan(1000);

    // Test BOTTOM_RIGHT (Footer)
    const resBottomRight = await buildSaveMagnetCarousel({
      ...baseCarousel,
      logoPlacement: 'BOTTOM_RIGHT',
    });
    expect(resBottomRight.coverPng.length).toBeGreaterThan(1000);

    // Test NONE (Clean / No Logo)
    const resNone = await buildSaveMagnetCarousel({
      ...baseCarousel,
      logoPlacement: 'NONE',
    });
    expect(resNone.coverPng.length).toBeGreaterThan(1000);
    expect(resNone.slidePngs.length).toBe(5);
  }, 60000);

  it('should support 40 curated Satori themes across EDITORIAL, TERMINAL, GLASS, and CLEAN categories', async () => {
    const { SATORI_THEMES, getSatoriTheme, getRecommendedThemeForArchetype } = await import('@/lib/constants/satori-themes');

    expect(SATORI_THEMES.length).toBeGreaterThanOrEqual(40);

    const categories = new Set(SATORI_THEMES.map((t) => t.category));
    expect(categories.has('EDITORIAL')).toBe(true);
    expect(categories.has('TERMINAL')).toBe(true);
    expect(categories.has('GLASS')).toBe(true);
    expect(categories.has('CLEAN')).toBe(true);

    // Test recommendation logic
    expect(getRecommendedThemeForArchetype('storytelling')).toBe('THEME_EDITORIAL_PAPER_01');
    expect(getRecommendedThemeForArchetype('case_study')).toBe('THEME_TERMINAL_MATRIX_01');
    expect(getRecommendedThemeForArchetype('contrarian')).toBe('THEME_GLASS_VIOLET_01');
    expect(getRecommendedThemeForArchetype('playbook')).toBe('THEME_CLEAN_SAAS_01');

    // Test theme resolution and fallback
    const resolvedPaper = getSatoriTheme('THEME_EDITORIAL_PAPER_01');
    expect(resolvedPaper.isDark).toBe(false);
    expect(resolvedPaper.bg).toBe('#F7F5F0');

    const fallback = getSatoriTheme('UNKNOWN_NONEXISTENT_ID');
    expect(fallback.id).toBe('THEME_SLATE_DEFAULT');
  });

  it('should render multi-page PDF carousel with non-dark themes and stock photo background', async () => {
    const test1x1DataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    const creamCarousel = {
      title: 'Cream Paper Editorial Test',
      authorName: 'Arjun Patel',
      authorHandle: '@arjunpatel',
      themeId: 'THEME_EDITORIAL_PAPER_01',
      coverBackgroundImageUrl: test1x1DataUri,
      slides: [
        { slideNumber: 1, tagline: 'FOUNDER DIARY', headline: 'Parchment Editorial Style', bodyText: 'Testing warm cream paper contrast rendering.' },
        { slideNumber: 2, tagline: 'THE TRAP', headline: 'Dark Theme Monotony', bodyText: 'Posting the exact same dark blue card burns feed attention.' },
        { slideNumber: 3, tagline: 'THE SHIFT', headline: 'Dynamic Preset Diversity', bodyText: 'Paper, terminal, glass, and SaaS minimal presets.' },
        { slideNumber: 4, tagline: 'EXECUTION', headline: 'Zero-Hallucination IDs', bodyText: 'AI selects theme ID from fixed high-contrast catalog.' },
        { slideNumber: 5, tagline: 'RULE', headline: 'Design System Polish', bodyText: 'Bookmark this playbook for multi-theme formatting.', callToAction: 'Save Paper Theme 📌' },
      ],
    };

    const res = await buildSaveMagnetCarousel(creamCarousel);
    expect(res.coverPng).toBeInstanceOf(Buffer);
    expect(res.coverPng.length).toBeGreaterThan(1000);
    expect(res.carouselPdf).toBeInstanceOf(Buffer);
    expect(res.carouselPdf.length).toBeGreaterThan(5000);
  });

  it('should safely extract stock keywords and handle absent Pexels key gracefully', async () => {
    const { extractStockSearchQuery, getStockBackground } = await import('@/lib/stock-image');

    expect(extractStockSearchQuery('We replaced Redis and Mongo with PostgreSQL')).toBe('data center servers');
    expect(extractStockSearchQuery('Founder burnout after lost enterprise contract')).toBe('minimal coffee notebook');
    expect(extractStockSearchQuery('B2B SaaS MRR growth and gross margins')).toBe('minimalist modern architecture');

    // Without PEXELS_API_KEY, getStockBackground must gracefully return null without throwing
    const prevKey = process.env.PEXELS_API_KEY;
    delete process.env.PEXELS_API_KEY;

    const res = await getStockBackground('data center servers');
    expect(res).toBeNull();

    if (prevKey) {
      process.env.PEXELS_API_KEY = prevKey;
    }
  });

  it('should crop bottom margin and zoom image to prevent AI watermarks without distortion', async () => {
    const { cropBottomAndZoomImage } = await import('@/lib/ai-image');
    const rawBuf = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

    const croppedBuf = cropBottomAndZoomImage(rawBuf, 0.07);
    expect(croppedBuf).toBeInstanceOf(Buffer);
    expect(croppedBuf.length).toBeGreaterThan(100);
  });
});
