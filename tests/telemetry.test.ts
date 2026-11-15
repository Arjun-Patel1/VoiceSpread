import { describe, it, expect } from 'vitest';
import { prisma } from '../lib/prisma';

describe('Website & Web App Telemetry Pipeline', () => {
  const testSessionId = `test_sid_${Date.now()}`;
  const testVisitorId = `test_vid_${Date.now()}`;

  it('should create a WebSession and record dwell time & CTA clicks', async () => {
    // 1. Create a session with homepage dwell time
    const session = await prisma.webSession.create({
      data: {
        sessionId: testSessionId,
        visitorId: testVisitorId,
        firstPage: '/',
        lastPage: '/',
        homepageDwellSeconds: 145, // 2m 25s
        appDwellSeconds: 0,
        totalDwellSeconds: 145,
        pageViewsCount: 1,
        ctaClicksCount: 0,
        deviceType: 'DESKTOP',
        browser: 'Chrome',
        os: 'macOS',
      },
    });

    expect(session.id).toBeDefined();
    expect(session.homepageDwellSeconds).toBe(145);

    // 2. Record CTA Click: Buy Now (Founder Pro)
    const eventBuyPro = await prisma.webTelemetryEvent.create({
      data: {
        sessionId: testSessionId,
        visitorId: testVisitorId,
        eventType: 'CTA_CLICK',
        page: '/',
        elementId: 'cta_buy_pro',
        elementText: 'Get Started with Founder Pro ⚡',
        dwellSeconds: 145,
        metadata: { tier: 'pro', interval: 'annual' },
      },
    });

    expect(eventBuyPro.elementId).toBe('cta_buy_pro');

    // 3. Record CTA Click: Try Now (Interactive Sandbox Preset)
    const eventTryPreset = await prisma.webTelemetryEvent.create({
      data: {
        sessionId: testSessionId,
        visitorId: testVisitorId,
        eventType: 'CTA_CLICK',
        page: '/',
        elementId: 'cta_preset_supabase',
        elementText: 'Preset: supabase',
        metadata: { presetId: 'supabase' },
      },
    });

    expect(eventTryPreset.elementId).toBe('cta_preset_supabase');

    // 4. Update session to simulate visiting dashboard
    const updatedSession = await prisma.webSession.update({
      where: { sessionId: testSessionId },
      data: {
        lastPage: '/dashboard',
        appDwellSeconds: 520, // 8m 40s
        totalDwellSeconds: 145 + 520,
        ctaClicksCount: 2,
        converted: true,
      },
    });

    expect(updatedSession.appDwellSeconds).toBe(520);
    expect(updatedSession.ctaClicksCount).toBe(2);
    expect(updatedSession.converted).toBe(true);

    // 5. Clean up test records
    await prisma.webTelemetryEvent.deleteMany({ where: { sessionId: testSessionId } });
    await prisma.webSession.deleteMany({ where: { sessionId: testSessionId } });
  });
});

