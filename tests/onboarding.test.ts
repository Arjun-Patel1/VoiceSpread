import { describe, it, expect } from 'vitest';
import { auditLinkedInProfileAndHeadline, generateTelegramPairingLink } from '@/app/actions/onboarding';

describe('Milestone 4: Onboarding & LinkedIn Integration QA', () => {
  it('should audit headline and generate exactly 3 content pillars', async () => {
    const result = await auditLinkedInProfileAndHeadline(
      'Founder @ SaaS Startup | Building in Public',
      'Early Stage B2B Founders'
    );

    expect(result.headlineScore).toBeGreaterThanOrEqual(1);
    expect(result.headlineScore).toBeLessThanOrEqual(100);
    expect(result.revisedHeadline).toBeDefined();
    expect(result.recommendedPillars).toHaveLength(3);
    expect(result.toneKeywords.length).toBeGreaterThan(0);
  });

  it('should generate a cryptographically random Telegram pairing code and deep link', () => {
    const { code, deepLink } = generateTelegramPairingLink('user_123');

    expect(code).toHaveLength(32); // 16 bytes = 32 hex chars
    expect(deepLink).toContain('t.me/');
    expect(deepLink).toContain(`?start=${code}`);
  });
});
