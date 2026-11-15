'use client';

/**
 * First-party, privacy-preserving client telemetry & dwell-time tracker.
 * Zero external trackers, zero bloat, highly accurate beacon dispatch.
 */

// Generate or retrieve persistent visitor ID (persisted across sessions in localStorage)
export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'server_render';
  try {
    let visitorId = localStorage.getItem('vokvelo_vid');
    if (!visitorId) {
      visitorId = 'vid_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
      localStorage.setItem('vokvelo_vid', visitorId);
    }
    return visitorId;
  } catch {
    return 'fallback_vid';
  }
}

// Generate or retrieve session ID (per tab/browser session in sessionStorage)
export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'server_session';
  try {
    let sessionId = sessionStorage.getItem('vokvelo_sid');
    if (!sessionId) {
      sessionId = 'sid_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
      sessionStorage.setItem('vokvelo_sid', sessionId);
    }
    return sessionId;
  } catch {
    return 'fallback_sid';
  }
}

// Extract UTM parameters and referrer context
export function getTrafficContext(): {
  referrer: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  deviceType: 'DESKTOP' | 'MOBILE' | 'TABLET';
  browser: string;
  os: string;
  screenResolution: string;
} {
  if (typeof window === 'undefined') {
    return {
      referrer: '',
      deviceType: 'DESKTOP',
      browser: 'Unknown',
      os: 'Unknown',
      screenResolution: '0x0',
    };
  }

  const urlParams = new URLSearchParams(window.location.search);
  const userAgent = navigator.userAgent || '';
  
  // Detect device type
  let deviceType: 'DESKTOP' | 'MOBILE' | 'TABLET' = 'DESKTOP';
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(userAgent)) {
    deviceType = 'TABLET';
  } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated/i.test(userAgent)) {
    deviceType = 'MOBILE';
  }

  // Detect simple browser name
  let browser = 'Other';
  if (userAgent.indexOf('Firefox') > -1) browser = 'Firefox';
  else if (userAgent.indexOf('SamsungBrowser') > -1) browser = 'Samsung Internet';
  else if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) browser = 'Opera';
  else if (userAgent.indexOf('Trident') > -1) browser = 'Internet Explorer';
  else if (userAgent.indexOf('Edge') > -1 || userAgent.indexOf('Edg') > -1) browser = 'Edge';
  else if (userAgent.indexOf('Chrome') > -1) browser = 'Chrome';
  else if (userAgent.indexOf('Safari') > -1) browser = 'Safari';

  // Detect simple OS
  let os = 'Other';
  if (userAgent.indexOf('Win') !== -1) os = 'Windows';
  else if (userAgent.indexOf('Mac') !== -1) os = 'macOS';
  else if (userAgent.indexOf('Linux') !== -1) os = 'Linux';
  else if (userAgent.indexOf('Android') !== -1) os = 'Android';
  else if (userAgent.indexOf('like Mac') !== -1) os = 'iOS';

  return {
    referrer: document.referrer || '',
    utmSource: urlParams.get('utm_source') || undefined,
    utmMedium: urlParams.get('utm_medium') || undefined,
    utmCampaign: urlParams.get('utm_campaign') || undefined,
    deviceType,
    browser,
    os,
    screenResolution: `${window.innerWidth}x${window.innerHeight}`,
  };
}

export interface TelemetryPayload {
  eventType: 'PAGE_VIEW' | 'PAGE_DWELL' | 'CTA_CLICK' | 'SCROLL_DEPTH' | 'SANDBOX_EXPERIMENT' | 'TAB_SWITCH' | 'FEATURE_ACTION';
  page: string;
  elementId?: string;
  elementText?: string;
  dwellSeconds?: number;
  scrollDepth?: number;
  userId?: string | null;
  metadata?: Record<string, any>;
}

// Safe beacon dispatch that never interrupts UX
export function sendTelemetry(payload: TelemetryPayload): void {
  if (typeof window === 'undefined') return;

  try {
    const sessionId = getOrCreateSessionId();
    const visitorId = getOrCreateVisitorId();
    const traffic = getTrafficContext();

    const fullPayload = {
      sessionId,
      visitorId,
      ...traffic,
      ...payload,
      timestamp: new Date().toISOString(),
    };

    const serialized = JSON.stringify(fullPayload);
    const endpoint = '/api/analytics/track';

    // Prefer navigator.sendBeacon for non-blocking unload safety
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([serialized], { type: 'application/json' });
      const queued = navigator.sendBeacon(endpoint, blob);
      if (!queued) {
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: serialized,
          keepalive: true,
        }).catch(() => {});
      }
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
        keepalive: true,
      }).catch(() => {});
    }
  } catch (err) {
    // Silent fail so customer UX is never affected
    console.debug('[Telemetry] Dispatch suppressed:', err);
  }
}

// Track CTA Click Helper
export function trackCtaClick(
  elementId: string,
  elementText?: string,
  metadata?: Record<string, any>,
  page: string = window.location.pathname
): void {
  sendTelemetry({
    eventType: 'CTA_CLICK',
    page,
    elementId,
    elementText,
    metadata,
  });
}

