/**
 * Vokvelo Advanced Scheduling & Anti-Bot Jitter Engine
 * Handles exact timestamp scheduling and randomized organic window drops
 * to prevent social algorithm bot penalties.
 */

export type ScheduleMode = 'NOW' | 'EXACT' | 'ORGANIC_WINDOW';
export type PublishingDestination = 'LINKEDIN_PERSONAL' | 'LINKEDIN_COMPANY' | 'X_TWITTER' | 'BOTH';

export interface PresetWindow {
  id: string;
  label: string;
  hourStart: number;
  hourEnd: number;
  description: string;
  algorithmicReasoning: string;
}

export const PRESET_ORGANIC_WINDOWS: PresetWindow[] = [
  {
    id: 'MORNING_COMMUTE',
    label: 'Morning Commute (8:00 - 9:00 AM)',
    hourStart: 8,
    hourEnd: 9,
    description: 'Catches executives checking feeds during morning coffee or transit.',
    algorithmicReasoning: 'High mobile open rate; optimal for contrarian hooks (<110 words).',
  },
  {
    id: 'PEAK_EXECUTIVE_DWELL',
    label: 'Peak Executive Dwell (9:30 - 11:00 AM)',
    hourStart: 9,
    hourEnd: 11,
    description: 'Prime desktop dwell time when tech leaders review technical breakdowns.',
    algorithmicReasoning: 'Maximum bookmark and save velocity for 5-slide PDF carousels.',
  },
  {
    id: 'LUNCH_READ',
    label: 'Mid-Day Reset (12:30 - 1:30 PM)',
    hourStart: 12,
    hourEnd: 14,
    description: 'High informal scrolling rate during lunch breaks and context switches.',
    algorithmicReasoning: 'Strong engagement for founder vulnerability and behind-the-scenes stories.',
  },
  {
    id: 'EVENING_DEEP_DIVE',
    label: 'Evening Engineering Wind-down (5:30 - 7:00 PM)',
    hourStart: 17,
    hourEnd: 19,
    description: 'Engineers finishing sprint reviews and scanning technical debates.',
    algorithmicReasoning: 'Drives high quote-tweet velocity for 16:9 obsidian terminal cards.',
  },
];

export interface CalculateScheduleParams {
  mode: ScheduleMode;
  exactDateTime?: string | Date;
  targetDate?: string | Date; // Date for window, e.g. "2026-11-14"
  hourStart?: number;         // e.g. 9
  hourEnd?: number;           // e.g. 10
  timezoneOffsetMinutes?: number; // Client timezone offset
  timezone?: string;          // User IANA timezone, e.g. "Asia/Kolkata", "Asia/Calcutta", "UTC"
}

/**
 * Converts a target local time in a specified IANA timezone into an exact UTC Date.
 * Handles daylight saving transitions and local boundary wrapping.
 */
export function getUtcDateForTimezone(
  targetDate: Date | string,
  timeStr: string,
  timezone: string = 'Asia/Kolkata'
): Date {
  const [targetH, targetM] = (timeStr || '10:00').split(':').map(Number);
  const now = new Date();
  const base = targetDate ? new Date(targetDate) : now;
  const validTz = timezone || 'Asia/Kolkata';

  let dateStr: string;
  try {
    const tzFormatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: validTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    dateStr = tzFormatter.format(base);
  } catch {
    dateStr = base.toISOString().slice(0, 10);
  }

  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: validTz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    });

    const targetIso = `${dateStr}T${String(targetH).padStart(2, '0')}:${String(targetM).padStart(2, '0')}:00`;
    const approxUtc = new Date(`${targetIso}Z`);
    const parts = dtf.formatToParts(approxUtc);
    const getP = (t: string) => parts.find((p) => p.type === t)?.value || '0';
    const asTz = new Date(
      Date.UTC(
        Number(getP('year')),
        Number(getP('month')) - 1,
        Number(getP('day')),
        Number(getP('hour')) % 24,
        Number(getP('minute')),
        Number(getP('second'))
      )
    );
    const offsetMs = asTz.getTime() - approxUtc.getTime();
    return new Date(approxUtc.getTime() - offsetMs);
  } catch {
    const fallback = new Date(base);
    fallback.setHours(targetH, targetM, 0, 0);
    return fallback;
  }
}

/**
 * Calculates the exact publication timestamp based on user preference and timezone.
 * In ORGANIC_WINDOW mode, it generates a pseudo-random minute offset within the window
 * in the user's local timezone so the post does not publish on exact clockwork intervals,
 * preventing platform anti-automation flags and looking completely natural.
 */
export function calculateScheduledTimestamp(params: CalculateScheduleParams): Date {
  const { mode, exactDateTime, targetDate, hourStart = 9, hourEnd = 11, timezone = 'Asia/Kolkata' } = params;

  if (mode === 'NOW') {
    return new Date();
  }

  if (mode === 'EXACT' && exactDateTime) {
    const dt = new Date(exactDateTime);
    if (!isNaN(dt.getTime())) {
      return dt;
    }
    return new Date();
  }

  // ORGANIC_WINDOW: Generate jittered organic timestamp within [hourStart, hourEnd] in user's timezone
  const now = new Date();
  const windowDurationMinutes = Math.max(15, (hourEnd - hourStart) * 60);
  const randomMinuteOffset = Math.floor(Math.random() * windowDurationMinutes);
  const randomSeconds = Math.floor(Math.random() * 60);

  const targetHour = hourStart + Math.floor(randomMinuteOffset / 60);
  const targetMinute = randomMinuteOffset % 60;
  const targetTimeStr = `${String(targetHour).padStart(2, '0')}:${String(targetMinute).padStart(2, '0')}`;

  const baseDate = targetDate ? new Date(targetDate) : now;
  let scheduledDate = getUtcDateForTimezone(baseDate, targetTimeStr, timezone);

  // If the target window has already passed in the user's timezone, push to tomorrow
  if (scheduledDate.getTime() <= now.getTime()) {
    const tomorrow = new Date(now.getTime() + 24 * 3600 * 1000);
    scheduledDate = getUtcDateForTimezone(tomorrow, targetTimeStr, timezone);
  }

  // Add random seconds for natural jitter
  scheduledDate = new Date(scheduledDate.getTime() + randomSeconds * 1000);

  return scheduledDate;
}

/**
 * Maps publishing destination choice into standard database platform keys.
 */
export function normalizeTargetPlatform(destination: PublishingDestination): {
  targetPlatform: 'LINKEDIN' | 'X_TWITTER' | 'BOTH';
  linkedinTargetType: 'PERSONAL' | 'ORGANIZATION';
} {
  switch (destination) {
    case 'LINKEDIN_COMPANY':
      return { targetPlatform: 'LINKEDIN', linkedinTargetType: 'ORGANIZATION' };
    case 'X_TWITTER':
      return { targetPlatform: 'X_TWITTER', linkedinTargetType: 'PERSONAL' };
    case 'BOTH':
      return { targetPlatform: 'BOTH', linkedinTargetType: 'PERSONAL' };
    case 'LINKEDIN_PERSONAL':
    default:
      return { targetPlatform: 'LINKEDIN', linkedinTargetType: 'PERSONAL' };
  }
}

