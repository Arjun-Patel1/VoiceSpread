// lib/constants/x-closures-library.ts

export type XClosureCategory = 'ARCHITECTURE_INFRA' | 'UNIT_ECONOMICS' | 'GTM_OUTBOUND' | 'PRODUCT_UX';

export interface XKickerTemplate {
  id: string;
  category: XClosureCategory;
  kickerAphorism: string;
  quoteTweetMagnet: string;
  bestFor: string;
}

export const MASTER_X_KICKERS: XKickerTemplate[] = [
  // =========================================================================
  // DOMAIN 1: ARCHITECTURE & INFRASTRUCTURE
  // =========================================================================
  {
    id: 'X_KICK_01',
    category: 'ARCHITECTURE_INFRA',
    kickerAphorism: 'Fast models for extraction. Frontier models for reasoning. Stop paying frontier tax for intern tasks.',
    quoteTweetMagnet: 'If your vector index fits in RAM, paying for a hosted cluster isn\'t architecture—it\'s a donation.',
    bestFor: 'LLM routers, small models (Groq/Flash), token cost optimization',
  },
  {
    id: 'X_KICK_02',
    category: 'ARCHITECTURE_INFRA',
    kickerAphorism: 'Don\'t buy cluster scale when you have table size.',
    quoteTweetMagnet: 'Premature distributed architecture is how engineering teams burn seed rounds without shipping product.',
    bestFor: 'In-memory SQLite, Postgres vs vector clusters, infra minimalism',
  },
  {
    id: 'X_KICK_03',
    category: 'ARCHITECTURE_INFRA',
    kickerAphorism: 'Boring databases running in memory will outperform hyped cloud clusters 99 times out of 100.',
    quoteTweetMagnet: 'Latency is a design choice. If your p99 is over 500ms, you didn\'t scale—you drifted.',
    bestFor: 'Edge computing, embedded storage, zero-latency workflows',
  },
  {
    id: 'X_KICK_11',
    category: 'ARCHITECTURE_INFRA',
    kickerAphorism: 'Stop optimizing for Netflix scale before you even hit $10k MRR.',
    quoteTweetMagnet: 'Four engineers and twelve microservices isn\'t an architecture. It\'s organizational self-harm.',
    bestFor: 'Postgres monolith vs Kubernetes, microservice teardowns, pg-boss',
  },

  // =========================================================================
  // DOMAIN 2: GTM, SALES & OUTBOUND
  // =========================================================================
  {
    id: 'X_KICK_04',
    category: 'GTM_OUTBOUND',
    kickerAphorism: 'Volume is cheap. Intentional relevance is the only moat left.',
    quoteTweetMagnet: 'If your outbound relies on 10,000 automated emails to get 1 meeting, your product has no positioning.',
    bestFor: 'Cold email teardowns, targeted audio memos, B2B sales automation',
  },
  {
    id: 'X_KICK_05',
    category: 'GTM_OUTBOUND',
    kickerAphorism: 'Spam filters didn\'t kill outbound sales. Generic AI templates did.',
    quoteTweetMagnet: 'One 60-second personalized audio teardown beats 500 generic cold emails every single day.',
    bestFor: 'Hyper-personalized audio/video teardowns, executive outreach',
  },
  {
    id: 'X_KICK_10',
    category: 'GTM_OUTBOUND',
    kickerAphorism: 'People don\'t want polished marketing speak. They want the founder\'s real, unfiltered brain.',
    quoteTweetMagnet: 'A 30-second raw voice note from a founder building in public will outperform a $5k/mo agency retainer every single time.',
    bestFor: 'Founder-led growth, firing ghostwriting agencies, unfiltered voice notes',
  },
  {
    id: 'X_KICK_12',
    category: 'GTM_OUTBOUND',
    kickerAphorism: 'A working product link beats a 20-slide pitch deck every single time.',
    quoteTweetMagnet: 'Technical investors don\'t wire checks for pretty Canva slides. They wire checks for live telemetry and Stripe dashboards.',
    bestFor: 'Telemetry pitching, live Loom vs pitch decks, angel fundraising',
  },

  // =========================================================================
  // DOMAIN 3: UNIT ECONOMICS & PRICING
  // =========================================================================
  {
    id: 'X_KICK_06',
    category: 'UNIT_ECONOMICS',
    kickerAphorism: 'If they won\'t pay $50 to test, they will never pay $500 to keep.',
    quoteTweetMagnet: 'A free trial in an AI startup is just an unpaid GPU subsidy for tire-kickers.',
    bestFor: 'Paid onboarding audits, killing free trials, day-1 unit profitability',
  },
  {
    id: 'X_KICK_07',
    category: 'UNIT_ECONOMICS',
    kickerAphorism: 'Charge on day one. Real validation is a credit card, not an email signup.',
    quoteTweetMagnet: '60% fewer signups with 78% paid conversion beats 10,000 vanity signups and an empty bank account.',
    bestFor: 'Pricing filters, churn elimination, bootstrap economics',
  },
  {
    id: 'X_KICK_13',
    category: 'UNIT_ECONOMICS',
    kickerAphorism: 'Align pricing with the leverage you create, not team headcount.',
    quoteTweetMagnet: 'If your software automates headcount, per-seat pricing punishes your revenue when your customer wins.',
    bestFor: 'Usage-based pricing vs per-seat, AI agent monetization, net revenue retention',
  },

  // =========================================================================
  // DOMAIN 4: PRODUCT, UX & SIMPLICITY
  // =========================================================================
  {
    id: 'X_KICK_08',
    category: 'PRODUCT_UX',
    kickerAphorism: 'If your software requires a tutorial to navigate, you built overhead—not a product.',
    quoteTweetMagnet: 'Most B2B SaaS dashboards are just $50k React repos built to do what a single Telegram button does in 200ms.',
    bestFor: 'Headless Telegram/Slack UX, eliminating dashboards, one-tap approvals',
  },
  {
    id: 'X_KICK_09',
    category: 'PRODUCT_UX',
    kickerAphorism: 'Software shouldn\'t be another browser tab. It should live where the founder already works.',
    quoteTweetMagnet: 'Tap once, approve, and move on with your life. Stop forcing users to log into dashboards.',
    bestFor: 'Chat-native workflows, executive productivity, zero-click latency',
  },
  {
    id: 'X_KICK_14',
    category: 'PRODUCT_UX',
    kickerAphorism: 'Technical buyers don\'t trust adjectives. They trust architecture.',
    quoteTweetMagnet: 'Put your database schema and webhook diagrams on the homepage. Watch demo bookings double in 10 days.',
    bestFor: 'API documentation as marketing, technical buyer conversion, developer landing pages',
  },
];

/**
 * Deterministically resolves topic category from context text to prevent cross-domain prompt pollution.
 */
export function detectDomainCategory(text: string): XClosureCategory {
  if (/cold\s*email|outbound|sales|prospecting|teardown|booking|open\s*rate|sdr|pipeline|agency|retainer|pitch\s*deck|canva|angel|investor/i.test(text)) {
    return 'GTM_OUTBOUND';
  }
  if (/trial|pricing|paid\s*onboarding|churn|audit\s*fee|monetization|\$49|\$499|\$350|free\s*tier|per-seat|headcount|leverage|mrr/i.test(text)) {
    return 'UNIT_ECONOMICS';
  }
  if (/dashboard|telegram|slack|inline\s*button|chat|onboarding\s*call|chore|ui\b|browser\s*tab|heatmap|hero\s*copy|docs/i.test(text)) {
    return 'PRODUCT_UX';
  }
  return 'ARCHITECTURE_INFRA';
}

/**
 * Injects category-locked X kickers strictly relevant to the post topic.
 */
export function getXClosuresPromptBlock(contextOrCategory?: string): string {
  let targetCategory: XClosureCategory = 'ARCHITECTURE_INFRA';

  if (contextOrCategory) {
    if (['ARCHITECTURE_INFRA', 'UNIT_ECONOMICS', 'GTM_OUTBOUND', 'PRODUCT_UX'].includes(contextOrCategory)) {
      targetCategory = contextOrCategory as XClosureCategory;
    } else {
      targetCategory = detectDomainCategory(contextOrCategory);
    }
  }

  const filteredKickers = MASTER_X_KICKERS.filter((k) => k.category === targetCategory);
  const activeKickers = filteredKickers.length > 0 ? filteredKickers : MASTER_X_KICKERS.slice(0, 4);

  const kickersText = activeKickers
    .map((k) => `• [${k.id}] (${k.category}): "${k.kickerAphorism}"\n  (Quote-Tweet Magnet: "${k.quoteTweetMagnet}")`)
    .join('\n');

  return `BATTLE-TESTED X (TWITTER) KICKER SWIPE FILE (DOMAIN-LOCKED TO: ${targetCategory}):
${kickersText}

CRITICAL RULES FOR 𝕏 CLOSING LINES:
1. ZERO CROSS-DOMAIN POLLUTION: Strictly match the domain (${targetCategory}). Never inject AI token or model axioms into sales outbound, pricing, or product UX tweets.
2. FOUNDER SOUNDBITE PRIORITY: If the founder expressed a high-contrast metaphor in their audio (e.g., "sledgehammer to crack a peanut", "unpaid GPU subsidy for tire-kickers", "you built chores", "self-harm", "technical buyers trust architecture"), YOU MUST WEAVE THAT EXACT METAPHOR INTO THE CLOSING LINE.
3. NEVER end with "Thoughts?", "What do you think?", or rhetorical questions with chin-stroke emojis (🤔).
4. End with an IMMUTABLE LAW or a HIGH-GRAVITY APHORISM that forces the reader to quote-tweet or debate.`;
}
