// lib/constants/x-hooks-library.ts

export type XArchetype =
  | 'CONTRARIAN_KNIFE'
  | 'TELEMETRY_DROP'
  | 'OLD_VS_NEW'
  | 'FOUNDER_SCAR'
  | 'REPLY_MAGNET'
  | 'TEARDOWN_THREAD';

export interface XHookTemplate {
  id: string;
  archetype: XArchetype;
  name: string;
  line1: string;
  line2?: string;
  patternFormula: string;
  bestFor: string;
}

export const MASTER_X_HOOKS: XHookTemplate[] = [
  // =========================================================================
  // ARCHETYPE 1: CONTRARIAN_KNIFE (Sharp attack on an accepted best-practice)
  // =========================================================================
  {
    id: 'X_HOOK_CK_01',
    archetype: 'CONTRARIAN_KNIFE',
    name: 'The Engineering Malpractice Hook',
    line1: 'Burning [X]% of seed on [Hyped Tool] for [Trivial Task] is engineering malpractice.',
    line2: 'We split our stack last week:',
    patternFormula: '[Shocking Waste Metric] + [Accusation of Malpractice]',
    bestFor: 'AI token waste, heavyweight reasoning models, over-engineering',
  },
  {
    id: 'X_HOOK_CK_02',
    archetype: 'CONTRARIAN_KNIFE',
    name: 'The Chores Disguised as Software Hook',
    line1: 'Most [Industry Standard] SaaS dashboards shouldn\'t exist.',
    line2: 'They are chores disguised as features.',
    patternFormula: '[Industry Sacred Cow] + [Brutal Reframing as Chores]',
    bestFor: 'Headless UX, Telegram bots, killing cluttered web apps',
  },
  {
    id: 'X_HOOK_CK_03',
    archetype: 'CONTRARIAN_KNIFE',
    name: 'The Financial Suicide Hook',
    line1: 'A [Common Free/Cheap Offer] is financial suicide for an early-stage startup.',
    line2: 'Free-tier abusers rack up [Expense] and never convert.',
    patternFormula: '[Beloved SaaS Practice] + [Lethal Economic Diagnosis]',
    bestFor: 'Free trials vs paid onboarding, compute abusers, pricing audits',
  },
  {
    id: 'X_HOOK_CK_04',
    archetype: 'CONTRARIAN_KNIFE',
    name: 'The Vanity Architecture Hook',
    line1: 'Founders paying $[X]/mo for [Cluster Tool] when the entire dataset fits in [RAM]:',
    line2: 'We stripped out the remote cluster on Tuesday.',
    patternFormula: '[Unnecessary Infra Spend] vs [Actual Physical Dataset Size]',
    bestFor: 'Vector DBs vs SQLite, Postgres consolidation, Redis sprawl',
  },

  // =========================================================================
  // ARCHETYPE 2: TELEMETRY_DROP (Hard empirical numbers, before vs after)
  // =========================================================================
  {
    id: 'X_HOOK_TD_01',
    archetype: 'TELEMETRY_DROP',
    name: 'The Overnight Plunge Hook',
    line1: 'We tore out [Component] and replaced it with [Minimal Alternative].',
    line2: 'The telemetry shift overnight:',
    patternFormula: '[Action Taken] + [Telemetry Shift Signal]',
    bestFor: 'Latency drops (p99), token bill drops, RAM reduction',
  },
  {
    id: 'X_HOOK_TD_02',
    archetype: 'TELEMETRY_DROP',
    name: 'The 14-Day Split Telemetry Hook',
    line1: 'Ran a 14-day production split test on our [System Pipeline]:',
    line2: 'The telemetry numbers weren\'t even close:',
    patternFormula: '[Real-world Split Test] + [Decisive Metric Gap]',
    bestFor: 'Small vs large models, cold outbound audio vs email, hybrid search',
  },
  {
    id: 'X_HOOK_TD_03',
    archetype: 'TELEMETRY_DROP',
    name: 'The Microsecond Delta Hook',
    line1: 'Latency dropped from [Old Latency] to [New Latency] (a [X]x speedup).',
    line2: 'Infra bill: $[Old Cost] → $[New Cost].',
    patternFormula: '[Microsecond Speedup] + [Infra Bill Collapse]',
    bestFor: 'In-memory edge SQLite, serverless optimizations, Groq LPU inference',
  },

  // =========================================================================
  // ARCHETYPE 3: OLD_VS_NEW (Dead playbook vs The silent winners)
  // =========================================================================
  {
    id: 'X_HOOK_ON_01',
    archetype: 'OLD_VS_NEW',
    name: 'The Suicide Pact Hook',
    line1: 'Blasting [High Volume Activity] is a deliverability suicide pact.',
    line2: 'Spam filters cratered open rates below [Low %].',
    patternFormula: '[Volume GTM Trap] + [Instant Suicide Diagnosis]',
    bestFor: 'AI mass cold email vs 60s targeted audio teardowns, cold outreach',
  },
  {
    id: 'X_HOOK_ON_02',
    archetype: 'OLD_VS_NEW',
    name: 'The 2026 Shift Hook',
    line1: 'The 2024 playbook for [Domain] is officially dead.',
    line2: 'Here is what the top 1% of [Target Role] are doing instead:',
    patternFormula: '[Outdated Playbook] + [Top 1% Shift]',
    bestFor: 'AI agent frameworks, founder-led distribution, sales technology',
  },

  // =========================================================================
  // ARCHETYPE 4: FOUNDER_SCAR (Vulnerable, high-status architectural lesson)
  // =========================================================================
  {
    id: 'X_HOOK_FS_01',
    archetype: 'FOUNDER_SCAR',
    name: 'The $100k Mistake Hook',
    line1: 'We wasted $[X]k building [Feature/Architecture] that nobody wanted.',
    line2: 'Here is what happened behind closed doors:',
    patternFormula: '[Dollar Loss / Sunk Cost] + [Behind Closed Doors]',
    bestFor: 'Premature microservices, over-engineered dashboards, pivot stories',
  },
  {
    id: 'X_HOOK_FS_02',
    archetype: 'FOUNDER_SCAR',
    name: 'The Day-1 Unit Economics Scar',
    line1: 'If they won\'t pay $[Low Price] to test, they will never pay $[High Price] to keep.',
    line2: 'We learned this the hard way after burning [Expense]:',
    patternFormula: '[Psychological Pricing Truth] + [Direct Hard Lesson]',
    bestFor: 'SaaS pricing, paid trials, founder sales filters',
  },

  // =========================================================================
  // ARCHETYPE 5: REPLY_MAGNET & TEARDOWN_THREAD
  // =========================================================================
  {
    id: 'X_HOOK_RM_01',
    archetype: 'REPLY_MAGNET',
    name: 'The Polarizing Dilemma Hook',
    line1: 'Hard truth: 90% of [Domain] projects should be a [Boring Primitive].',
    line2: 'Not a [Overhyped Cluster/Framework].',
    patternFormula: '[Uncomfortable Reality] + [Boring vs Hyped Dilemma]',
    bestFor: 'Database architecture, microservices vs monolith, RAG pipelines',
  },
  {
    id: 'X_HOOK_TT_01',
    archetype: 'TEARDOWN_THREAD',
    name: 'The Complete Architecture Teardown Hook',
    line1: 'How we cut [Metric] by [X]% while dropping latency to [Y]ms 🧵',
    line2: 'The full production teardown and code architecture below:',
    patternFormula: '[Headline Metric Win] + [Thread Emoji 🧵]',
    bestFor: 'Tactical 5-tweet threads, step-by-step SOPs',
  },
];

/**
 * Injects the battle-tested X Hook swipe file into the LLM prompt.
 */
export function getXHooksPromptBlock(targetArchetype?: string): string {
  const filtered = targetArchetype
    ? MASTER_X_HOOKS.filter((h) => h.archetype === targetArchetype || targetArchetype.includes(h.archetype))
    : MASTER_X_HOOKS;

  const hookSamples = (filtered.length > 0 ? filtered : MASTER_X_HOOKS)
    .slice(0, 8)
    .map((h) => `• [${h.id}] (${h.archetype}): "${h.line1}" -> "${h.line2 || ''}" (Formula: ${h.patternFormula})`)
    .join('\n');

  return `BATTLE-TESTED X (TWITTER) HOOK SWIPE FILE (STRICTLY MODEL LINE 1 AFTER THESE FORMULAS):
${hookSamples}

HOOK RULES FOR 𝕏:
1. Line 1 MUST be strictly <55 characters.
2. ZERO idioms or polite preamble ("Stop using a sledgehammer", "Excited to share", "In today's fast-paced world").
3. Lead with balance-sheet bleed, operational waste, or the concrete paradox (Match author persona: GTM leads discuss pipeline waste / outbound suicide; engineers discuss latency / compute).`;
}

