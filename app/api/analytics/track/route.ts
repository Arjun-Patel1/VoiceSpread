import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    if (!rawBody) {
      return NextResponse.json({ success: false, error: 'Empty payload' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const {
      sessionId,
      visitorId,
      userId,
      eventType,
      page = '/',
      elementId,
      elementText,
      dwellSeconds = 0,
      scrollDepth,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType = 'DESKTOP',
      browser,
      os,
      screenResolution,
      metadata = {},
    } = payload;

    if (!sessionId || !eventType) {
      return NextResponse.json({ success: false, error: 'Missing sessionId or eventType' }, { status: 400 });
    }

    const cleanVisitorId = visitorId || `vid_${sessionId}`;
    const cleanDwell = typeof dwellSeconds === 'number' && !isNaN(dwellSeconds) ? Math.max(0, dwellSeconds) : 0;
    const isHomepage = page === '/';
    const isApp = page.startsWith('/dashboard') || page.startsWith('/editor') || page.startsWith('/admin');

    // 1. Upsert WebSession
    const existingSession = await prisma.webSession.findUnique({
      where: { sessionId },
    });

    if (!existingSession) {
      await prisma.webSession.create({
        data: {
          sessionId,
          visitorId: cleanVisitorId,
          userId: userId || null,
          referrer: referrer || null,
          utmSource: utmSource || null,
          utmMedium: utmMedium || null,
          utmCampaign: utmCampaign || null,
          deviceType: deviceType || 'DESKTOP',
          browser: browser || null,
          os: os || null,
          screenResolution: screenResolution || null,
          firstPage: page,
          lastPage: page,
          homepageDwellSeconds: isHomepage ? cleanDwell : 0,
          appDwellSeconds: isApp ? cleanDwell : 0,
          totalDwellSeconds: cleanDwell,
          pageViewsCount: eventType === 'PAGE_VIEW' ? 1 : 0,
          ctaClicksCount: eventType === 'CTA_CLICK' ? 1 : 0,
          hasBounced: false,
          converted: eventType === 'CTA_CLICK' && (elementId?.includes('buy') || elementId?.includes('signup')),
        },
      });
    } else {
      // Calculate updated dwell times
      const newHomepageDwell = isHomepage
        ? Math.max(existingSession.homepageDwellSeconds, cleanDwell)
        : existingSession.homepageDwellSeconds;

      const newAppDwell = isApp
        ? Math.max(existingSession.appDwellSeconds, cleanDwell)
        : existingSession.appDwellSeconds;

      const newTotalDwell = newHomepageDwell + newAppDwell;
      const newCtaCount = eventType === 'CTA_CLICK' ? existingSession.ctaClicksCount + 1 : existingSession.ctaClicksCount;
      const isBounce = newTotalDwell < 8 && newCtaCount === 0 && existingSession.pageViewsCount <= 1;

      await prisma.webSession.update({
        where: { sessionId },
        data: {
          userId: userId || existingSession.userId,
          lastPage: page,
          lastActiveAt: new Date(),
          homepageDwellSeconds: newHomepageDwell,
          appDwellSeconds: newAppDwell,
          totalDwellSeconds: newTotalDwell,
          pageViewsCount: eventType === 'PAGE_VIEW' ? { increment: 1 } : undefined,
          ctaClicksCount: eventType === 'CTA_CLICK' ? { increment: 1 } : undefined,
          hasBounced: isBounce,
          converted:
            existingSession.converted ||
            (eventType === 'CTA_CLICK' && (elementId?.includes('buy') || elementId?.includes('signup'))),
        },
      });
    }

    // 2. Insert WebTelemetryEvent
    await prisma.webTelemetryEvent.create({
      data: {
        sessionId,
        visitorId: cleanVisitorId,
        userId: userId || null,
        eventType,
        page,
        elementId: elementId || null,
        elementText: elementText ? String(elementText).substring(0, 150) : null,
        dwellSeconds: cleanDwell,
        scrollDepth: typeof scrollDepth === 'number' ? scrollDepth : null,
        metadata: metadata || {},
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Analytics Ingestion Error]:', msg);
    // Return 200 with error log so beacon calls do not throw client console alerts
    return NextResponse.json({ success: false, error: msg }, { status: 200 });
  }
}

