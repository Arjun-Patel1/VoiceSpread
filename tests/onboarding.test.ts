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

  it('should provide regional festive catalogs (Diwali for India, Christmas for USA & Canada)', async () => {
    const { getHolidaysForRegion, buildFestivePrompt } = await import('@/lib/festive-engine');

    const indiaHolidays = getHolidaysForRegion('INDIA');
    expect(indiaHolidays.some((h) => h.name.includes('Diwali'))).toBe(true);
    expect(indiaHolidays.some((h) => h.name.includes('Holi'))).toBe(true);

    const usaHolidays = getHolidaysForRegion('USA');
    expect(usaHolidays.some((h) => h.name.includes('Christmas'))).toBe(true);
    expect(usaHolidays.some((h) => h.name.includes('Thanksgiving'))).toBe(true);

    const canadaHolidays = getHolidaysForRegion('CANADA');
    expect(canadaHolidays.some((h) => h.name.includes('Christmas'))).toBe(true);
    expect(canadaHolidays.some((h) => h.name.includes('Canada Day'))).toBe(true);

    const festivePrompt = buildFestivePrompt('Happy Diwali', 'Overcoming code bloat and dark tech debt');
    expect(festivePrompt).toContain('Happy Diwali');
    expect(festivePrompt).toContain('founder authenticity');
  });

  it('should validate signup payload and require company website for AI brand grounding', async () => {
    const { POST } = await import('@/app/api/auth/signup/route');

    // Missing company website should fail
    const mockReqMissingWebsite = {
      json: async () => ({
        email: 'founder@testcompany.com',
        password: 'password123',
        companyWebsite: '',
      }),
    } as any;

    const resMissing = await POST(mockReqMissingWebsite);
    expect(resMissing.status).toBe(400);
    const dataMissing = await resMissing.json();
    expect(dataMissing.error).toContain('Company website URL is required');

    // Valid intake payload
    const mockReqValid = {
      json: async () => ({
        email: 'alex_test_founder@voicespread-test.ai',
        password: 'secure_password_123',
        name: 'Alex Vance',
        companyWebsite: 'https://voicespread-test.ai',
        companyName: 'VoiceSpread Test AI',
        industry: 'B2B_SAAS',
        companyStage: 'BOOTSTRAPPED',
        tier: 'PRO',
        archetypePreference: 'CONTRARIAN',
        approvalPreference: 'HIL',
      }),
    } as any;

    const resValid = await POST(mockReqValid);
    expect(resValid.status).toBe(200);
    const dataValid = await resValid.json();
    expect(dataValid.success).toBe(true);
    expect(dataValid.emailConfirmationSent).toBe(true);
    expect(dataValid.user.companyWebsite).toBe('https://voicespread-test.ai');
  });
});
