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
}

/**
 * Calculates the exact publication timestamp based on user preference.
 * In ORGANIC_WINDOW mode, it generates a pseudo-random minute offset within the window
 * so the post does not publish on exact clockwork intervals (e.g., 09:00:00 AM),
 * preventing platform anti-automation flags and looking completely natural.
 */
export function calculateScheduledTimestamp(params: CalculateScheduleParams): Date {
  const { mode, exactDateTime, targetDate, hourStart = 9, hourEnd = 10 } = params;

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

  // ORGANIC_WINDOW: Generate jittered organic timestamp within [hourStart, hourEnd]
  const baseDate = targetDate ? new Date(targetDate) : new Date();
  const scheduledDate = new Date(baseDate);

  // If the target window has already passed today, push to tomorrow
  const now = new Date();
  const isToday = scheduledDate.toDateString() === now.toDateString();
  const currentHour = now.getHours();

  if (isToday && currentHour >= hourEnd) {
    scheduledDate.setDate(scheduledDate.getDate() + 1);
  }

  // Calculate random minute and second within the window
  const windowDurationMinutes = Math.max(15, (hourEnd - hourStart) * 60);
  const randomMinuteOffset = Math.floor(Math.random() * windowDurationMinutes);
  const randomSeconds = Math.floor(Math.random() * 60);

  scheduledDate.setHours(hourStart, 0, 0, 0);
  scheduledDate.setMinutes(randomMinuteOffset);
  scheduledDate.setSeconds(randomSeconds);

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

