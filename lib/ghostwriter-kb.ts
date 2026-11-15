/**
 * The Ghostwriter Engine Master Knowledge Base & Rulebook
 * Hardcoded psychological principles, hook matrix, CTAs, and content cadence for LinkedIn algorithms.
 */

export type FunnelStage = 'TOF' | 'MOF' | 'BOF';

export interface DayCadence {
  day: string;
  theme: string;
  funnelStage: FunnelStage;
  archetype: 'CONTRARIAN' | 'PLAYBOOK' | 'STORY' | 'FRAMEWORK' | 'TEARDOWN' | 'MEMO';
  recommendedMedia: 'CAROUSEL_PDF' | 'IMAGE_PNG' | 'NONE';
  description: string;
}

export const WEEKLY_CONTENT_MATRIX: Record<number, DayCadence> = {
  1: {
    day: 'Monday',
    theme: 'Industry Contrarian / Trend Hijack',
    funnelStage: 'TOF',
    archetype: 'CONTRARIAN',
    recommendedMedia: 'NONE', // Pure text or bold quote card drives debate
    description: 'Attack a broken industry best practice or comment on fresh tech trends.',
  },
  2: {
    day: 'Tuesday',
    theme: 'Tactical Playbook & Teardown',
    funnelStage: 'MOF',
    archetype: 'PLAYBOOK',
    recommendedMedia: 'CAROUSEL_PDF', // 5-8 Slide save magnet on peak B2B dwell time
    description: 'High-density checklist or step-by-step framework readers bookmark to read later.',
  },
  3: {
    day: 'Wednesday',
    theme: 'The Purple Cow / Stat Experiment',
    funnelStage: 'TOF',
    archetype: 'CONTRARIAN',
    recommendedMedia: 'IMAGE_PNG', // Single stat callout or real screenshot
    description: 'Pattern interrupt mid-week: unconventional experiment, unhinged test, or radical data transparency.',
  },
  4: {
    day: 'Thursday',
    theme: 'System Architecture / Deep Framework',
    funnelStage: 'MOF',
    archetype: 'PLAYBOOK',
    recommendedMedia: 'CAROUSEL_PDF',
    description: 'Second peak B2B day: How we automated X in 4 steps.',
  },
  5: {
    day: 'Friday',
    theme: 'Founder Vulnerability & Lesson Learned',
    funnelStage: 'TOF',
    archetype: 'STORY',
    recommendedMedia: 'NONE', // Pure authentic text
    description: 'Vulnerable story about a near-miss, lost deal, or hard-won engineering tradeoff.',
  },
  6: {
    day: 'Saturday',
    theme: 'Product Teardown / Customer Case Study',
    funnelStage: 'BOF',
    archetype: 'STORY',
    recommendedMedia: 'IMAGE_PNG',
    description: 'How we solved problem X for ICP in 14 days without painful legacy hurdles.',
  },
  0: {
    day: 'Sunday',
    theme: 'Visionary Memo / 1-on-1 Founder Letter',
    funnelStage: 'MOF',
    archetype: 'CONTRARIAN',
    recommendedMedia: 'NONE',
    description: 'Quiet, reflective memo (150-200 words) setting intention before Monday.',
  },
};

/**
 * The 15 Master B2B Hooks (Used in 80% of viral founder posts)
 */
export const MASTER_HOOKS = [
  // Category A: Contrarian / Opposing Popular Belief
  {
    category: 'CONTRARIAN',
    line1: 'Everyone in [Industry] tells you to [Common Advice].',
    line2: 'Here is why that advice quietly destroys your [Key Metric]:',
  },
  {
    category: 'CONTRARIAN',
    line1: '[Common Industry Practice] is a trap for [Target Audience].',
    line2: 'Do this instead to protect your velocity:',
  },
  {
    category: 'CONTRARIAN',
    line1: 'Unpopular opinion in [Niche]: You don’t have a [Surface Problem] problem.',
    line2: 'You have a [Root Cause] problem. Here is the unvarnished breakdown:',
  },
  {
    category: 'CONTRARIAN',
    line1: 'Stop trying to fix [Problem] by adding more [Common Solution].',
    line2: 'Here is the 1 lever that actually moved the needle for us:',
  },

  // Category B: The Purple Cow / Hard Data & Proof
  {
    category: 'PURPLE_COW',
    line1: 'We did something completely counter-intuitive last [Timeframe]: [Unexpected Action].',
    line2: 'Here is what happened to our [Metric] (with real numbers):',
  },
  {
    category: 'PURPLE_COW',
    line1: 'I analyzed [Number] [Target Things] over the last [Timeframe].',
    line2: '90% of them fail at the exact same step:',
  },
  {
    category: 'PURPLE_COW',
    line1: 'How we went from [Metric A] to [Metric B] in [Timeframe].',
    line2: 'Without [Painful Industry Norm] or burning through engineering cycles:',
  },
  {
    category: 'PURPLE_COW',
    line1: '[Specific Dollar/Time Amount] wasted. [Number] months lost.',
    line2: '1 painful lesson about [Topic] every founder learns too late:',
  },

  // Category C: Founder Storytelling (In-The-Trenches)
  {
    category: 'STORY',
    line1: 'Last [Day of Week], an [ICP Role] told me something that made me rethink our entire [Topic].',
    line2: 'It stung, but they were 100% right:',
  },
  {
    category: 'STORY',
    line1: 'In [Year/Month], I made a mistake that almost cost us [High Stakes].',
    line2: 'Here is the exact timeline and how we engineered our way out:',
  },
  {
    category: 'STORY',
    line1: 'A [Job Title] asked me yesterday: "[Exact Direct Question]?"',
    line2: 'Here is the honest answer I gave them off the record:',
  },

  // Category D: Tactical Playbook / Save-Magnets (Best for PDF Carousels)
  {
    category: 'PLAYBOOK',
    line1: 'Here is the exact [Number]-step architecture we use to [Desirable Outcome].',
    line2: 'Steal this internal framework (saved us [Hours/Dollars] last quarter):',
  },
  {
    category: 'PLAYBOOK',
    line1: 'If I had to rebuild our [System/Product] from scratch in 2026:',
    line2: 'I would ignore 90% of the hype and only focus on these [Number] rules:',
  },
  {
    category: 'PLAYBOOK',
    line1: '99% of [Target Audience] overcomplicate [Topic].',
    line2: 'Here is the 2-minute practitioner breakdown swipeable in 5 slides:',
  },
  {
    category: 'PLAYBOOK',
    line1: 'The exact technical checklist we run before shipping [Topic]:',
    line2: 'Bookmark this so your team doesn’t deploy technical debt on Friday:',
  },
];

/**
 * High-Converting Battle-Tested CTAs
 */
export const HIGH_STATUS_CTAS = {
  CONTRARIAN: [
    'Where do you stand on this—is [Old Way] still working in your market, or have you shifted?',
    'Curious if other founders in [Niche] are hitting this exact bottleneck right now?',
    'What is the #1 tradeoff your team made when implementing [Topic]?',
  ],
  PLAYBOOK: [
    '🔖 Save this playbook to your bookmarks so you have the checklist next time you build.',
    'Send this to your tech lead or co-founder before your next quarterly sprint planning.',
    'Swipe through the 5 slides above and bookmark for quick reference.',
  ],
  STORY: [
    'Have you ever faced a similar pivot in your company? How did your team survive it?',
    'What was the hardest operational lesson you learned in your first 2 years?',
  ],
};

/**
 * Forbidden AI Slop & Cliches
 */
export const FORBIDDEN_AI_SLOP = [
  'delve', 'tapestry', 'testament', 'beacon', 'unleash', 'unlock', 'elevate',
  'foster', 'underscore', 'pivotal', 'game-changer', 'synergy', 'realm',
  'landscape', 'paradigm', 'embark', 'supercharge', 'revolutionize',
  "in today's fast-paced world", "in the ever-evolving landscape",
  "let's dive in", "buckle up", "grab a coffee", "thrilled to announce",
  "humbled to share", "sound familiar?", "the best part?", "the result?"
];
