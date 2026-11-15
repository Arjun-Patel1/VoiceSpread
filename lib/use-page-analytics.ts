'use client';

import { useEffect, useRef } from 'react';
import { sendTelemetry, TelemetryPayload } from './telemetry';

interface UsePageAnalyticsOptions {
  userId?: string | null;
  trackScroll?: boolean;
  heartbeatIntervalMs?: number;
  metadata?: Record<string, any>;
}

/**
 * Hook to track accurate active dwell time on a page.
 * - Pauses timer when user minimizes or switches tabs (visibilityState === 'hidden')
 * - Flushes accumulated dwell time periodically (heartbeat) and on tab close/unload (sendBeacon)
 * - Tracks scroll depth milestones (25%, 50%, 75%, 100%)
 */
export function usePageAnalytics(
  page: string,
  options: UsePageAnalyticsOptions = {}
) {
  const {
    userId = null,
    trackScroll = true,
    heartbeatIntervalMs = 20000, // 20s heartbeat
    metadata,
  } = options;

  // Track active seconds
  const activeSecondsRef = useRef<number>(0);
  const lastTickTimeRef = useRef<number>(Date.now());
  const isVisibleRef = useRef<boolean>(true);
  const scrollMilestonesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Reset tracking state on page change
    activeSecondsRef.current = 0;
    lastTickTimeRef.current = Date.now();
    isVisibleRef.current = document.visibilityState === 'visible';

    // 1. Initial PAGE_VIEW event
    sendTelemetry({
      eventType: 'PAGE_VIEW',
      page,
      userId,
      metadata,
    });

    // 2. Ticker timer: increments activeSeconds every second if document is visible
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        activeSecondsRef.current += 1;
      }
    }, 1000);

    // 3. Heartbeat dispatcher: periodically saves dwell time so far
    const heartbeat = setInterval(() => {
      if (activeSecondsRef.current > 0) {
        sendTelemetry({
          eventType: 'PAGE_DWELL',
          page,
          dwellSeconds: activeSecondsRef.current,
          userId,
          metadata: { ...metadata, isHeartbeat: true },
        });
      }
    }, heartbeatIntervalMs);

    // 4. Visibility Change Listener (pauses on tab switch, flushes dwell time)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        isVisibleRef.current = false;
        // Flush dwell time when user hides or navigates away
        if (activeSecondsRef.current > 0) {
          sendTelemetry({
            eventType: 'PAGE_DWELL',
            page,
            dwellSeconds: activeSecondsRef.current,
            userId,
            metadata: { ...metadata, reason: 'visibility_hidden' },
          });
        }
      } else {
        isVisibleRef.current = true;
        lastTickTimeRef.current = Date.now();
      }
    };

    // 5. BeforeUnload / PageHide Listener (ensures final dwell time is dispatched)
    const handleUnload = () => {
      if (activeSecondsRef.current > 0) {
        sendTelemetry({
          eventType: 'PAGE_DWELL',
          page,
          dwellSeconds: activeSecondsRef.current,
          userId,
          metadata: { ...metadata, reason: 'page_unload' },
        });
      }
    };

    // 6. Scroll Depth Tracker
    const handleScroll = () => {
      if (!trackScroll) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (scrollHeight <= 0) return;

      const scrollPercent = Math.round((scrollTop / scrollHeight) * 100);

      const milestones = [25, 50, 75, 100];
      for (const milestone of milestones) {
        if (scrollPercent >= milestone && !scrollMilestonesRef.current.has(milestone)) {
          scrollMilestonesRef.current.add(milestone);
          sendTelemetry({
            eventType: 'SCROLL_DEPTH',
            page,
            scrollDepth: milestone,
            userId,
            metadata,
          });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);
    if (trackScroll) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      clearInterval(timer);
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
      if (trackScroll) {
        window.removeEventListener('scroll', handleScroll);
      }

      // Flush on unmount (e.g. Next.js soft navigation)
      if (activeSecondsRef.current > 0) {
        sendTelemetry({
          eventType: 'PAGE_DWELL',
          page,
          dwellSeconds: activeSecondsRef.current,
          userId,
          metadata: { ...metadata, reason: 'component_unmount' },
        });
      }
    };
  }, [page, userId]);
}

