// lib/constants/hooks-library.ts

export interface HookTemplate {
    id: string;
    category: "CONTRARIAN" | "METRICS" | "STORY" | "SYSTEMS" | "PURPLE_COW";
    name: string;
    line1: string;
    line2: string;
    bestFor: string;
}

export const MASTER_B2B_HOOKS: HookTemplate[] = [
    // ==========================================
    // CATEGORY A: CONTRARIAN / ANTI-BEST-PRACTICE (1–6)
    // ==========================================
    {
        id: "HOOK_01",
        category: "CONTRARIAN",
        name: "The Delete It Hook",
        line1: "We deleted [Common Tool/Feature] from our stack last week.",
        line2: "Because our production metrics revealed a silent balance-sheet bleed:",
        bestFor: "Tech stack simplification, deleting features, cutting bloat"
    },
    {
        id: "HOOK_02",
        category: "CONTRARIAN",
        name: "The Fastest Way to Fail Hook",
        line1: "Sending [Common Practice] is the fastest way to get ignored by [High-Status Buyer].",
        line2: "Do this in 60 seconds instead:",
        bestFor: "Outbound sales, GTM mistakes, cold outreach alternatives"
    },
    {
        id: "HOOK_03",
        category: "CONTRARIAN",
        name: "The Broken Playbook Hook",
        line1: "The old playbook for [Topic] is dead.",
        line2: "If your team is still doing these 3 things, you are burning cash:",
        bestFor: "Industry shifts, outdated marketing/engineering habits"
    },
    {
        id: "HOOK_04",
        category: "CONTRARIAN",
        name: "The Symptom vs. Root Cause Hook",
        line1: "You don’t have a [Surface Problem] problem.",
        line2: "You have a [Root Cause] problem. Here is the 3-step fix:",
        bestFor: "Reframing founder bottlenecks (e.g., content vs. extraction, churn vs. onboarding)"
    },
    {
        id: "HOOK_05",
        category: "CONTRARIAN",
        name: "The Fake Productivity Hook",
        line1: "90% of [Common Activity] isn't actual work—it’s procrastination disguised as strategy.",
        line2: "Here is what actually moves the needle:",
        bestFor: "Founder productivity, agile rituals, over-planning"
    },
    {
        id: "HOOK_06",
        category: "CONTRARIAN",
        name: "The Stop Building Chores Hook",
        line1: "If your product requires a 20-minute tutorial just to use, you didn't build software.",
        line2: "You built chores for your customers.",
        bestFor: "UX design, headless/Telegram workflows, onboarding friction"
    },

    // ==========================================
    // CATEGORY B: HARD METRICS & UNIT ECONOMICS (7–12)
    // ==========================================
    {
        id: "HOOK_07",
        category: "METRICS",
        name: "The Boring Tech / High Margin Hook",
        line1: "Our gross margins sit at [X]% because we refused to use [Hyped Tool/Architecture].",
        line2: "Here is our entire 'boring' production stack:",
        bestFor: "Unit economics, database architecture, lean SaaS infrastructure"
    },
    {
        id: "HOOK_08",
        category: "METRICS",
        name: "The Side-by-Side Split Test Hook",
        line1: "We ran a 14-day split test between [Old Method] and [New Method].",
        line2: "The numbers weren't even close:",
        bestFor: "A/B tests, channel comparisons, growth experiments"
    },
    {
        id: "HOOK_09",
        category: "METRICS",
        name: "The Subtraction Win Hook",
        line1: "We removed [X]% of our [Page/Workflow/Steps] on Tuesday.",
        line2: "By Friday, [Core Metric] jumped by [Y]%. Here is what we cut:",
        bestFor: "Conversion rate optimization, product simplification"
    },
    {
        id: "HOOK_10",
        category: "METRICS",
        name: "The Cost Breakdown Hook",
        line1: "Most startups spend $[X]/month on [Category].",
        line2: "We spend $[Y]/month and get 3x the output. Here is the exact setup:",
        bestFor: "Cloud costs, AI token optimization, replacing agencies"
    },
    {
        id: "HOOK_11",
        category: "METRICS",
        name: "The Vanity vs. Pipeline Hook",
        line1: "[High Number] views got us 0 enterprise demos.",
        line2: "[Low Number] bookmarks on a 5-slide PDF got us [X] qualified founder calls:",
        bestFor: "B2B content strategy, dark social, save-magnet carousels"
    },
    {
        id: "HOOK_12",
        category: "METRICS",
        name: "The Time-to-Value Hook",
        line1: "It used to take us [X] hours to [Task].",
        line2: "Now it takes [Y] seconds inside [Tool/Workflow]. Here is the 4-step pipeline:",
        bestFor: "Automation workflows, speed improvements, AI pipelines"
    },

    // ==========================================
    // CATEGORY C: IN-THE-TRENCHES FOUNDER STORY (13–18)
    // ==========================================
    {
        id: "HOOK_13",
        category: "STORY",
        name: "The Brutal Buyer Quote Hook",
        line1: "A [Target Buyer Role] told me something on Tuesday that made me rewrite our roadmap:",
        line2: "\"[Direct, punchy 1-sentence quote from the call]\"",
        bestFor: "Customer discovery insights, sales call lessons, product pivots"
    },
    {
        id: "HOOK_14",
        category: "STORY",
        name: "The Perfectionism Trap Hook",
        line1: "For [X] months, I told myself I was 'too busy building' to [Important Action].",
        line2: "That was a lie. The real bottleneck was perfectionism:",
        bestFor: "Founder mindset, building in public, overcoming shipping anxiety"
    },
    {
        id: "HOOK_15",
        category: "STORY",
        name: "The Expensive Lesson Hook",
        line1: "I paid $[X] (and lost [Y] weeks) learning a brutal lesson about [Topic].",
        line2: "Here is the breakdown so you don't make the same mistake:",
        bestFor: "Hiring mistakes, bad vendor contracts, architecture rewrites"
    },
    {
        id: "HOOK_16",
        category: "STORY",
        name: "The Unfiltered Habit Shift Hook",
        line1: "I used to draft [Deliverable], rewrite it 4 times, and close the tab without shipping.",
        line2: "Then I instituted the 60-second rule:",
        bestFor: "Personal workflow changes, voice-to-content habits"
    },
    {
        id: "HOOK_17",
        category: "STORY",
        name: "The Lost Deal Autopsy Hook",
        line1: "We lost a $[X]k deal last month to a competitor with half our features.",
        line2: "When I asked the buyer why, their answer changed how we position our product:",
        bestFor: "Sales positioning, buyer psychology, competitive differentiation"
    },
    {
        id: "HOOK_18",
        category: "STORY",
        name: "The Sunday Night Realization Hook",
        line1: "If you are spending your Sunday night redoing work you pay a $[X]/mo vendor to do, fire the vendor.",
        line2: "Here is what we replaced them with:",
        bestFor: "Firing agencies, replacing broken SaaS tools, founder leverage"
    },

    // ==========================================
    // CATEGORY D: TACTICAL SYSTEMS & ARCHITECTURE (19–24)
    // ==========================================
    {
        id: "HOOK_19",
        category: "SYSTEMS",
        name: "The From-Scratch Blueprint Hook",
        line1: "If I had to build a [System/SaaS] from scratch today with $0 in funding:",
        line2: "Here is the exact 4-layer stack I would deploy on Day 1:",
        bestFor: "System architecture, tech stack recommendations, GTM stacks"
    },
    {
        id: "HOOK_20",
        category: "SYSTEMS",
        name: "The Prospect-Requested Blueprint Hook",
        line1: "3 out of 5 prospects this week asked how we automated our [Specific Workflow].",
        line2: "Here is the exact architecture—steal it:",
        bestFor: "Behind-the-scenes product workflows, technical teardowns"
    },
    {
        id: "HOOK_21",
        category: "SYSTEMS",
        name: "The Complexity Teardown Hook",
        line1: "99% of engineers overcomplicate [Technical Topic].",
        line2: "You only need these 3 components to handle production load:",
        bestFor: "Backend engineering, queue design, AI agent orchestration"
    },
    {
        id: "HOOK_22",
        category: "SYSTEMS",
        name: "The Internal Quality Filter Hook",
        line1: "Before we ship any [Feature/Campaign/Post], it has to pass our internal 4-point filter.",
        line2: "If it fails even 1 check, we scrap it:",
        bestFor: "Quality standards, ghostwriting laws, code review checklists"
    },
    {
        id: "HOOK_23",
        category: "SYSTEMS",
        name: "The Zero-Tab Workflow Hook",
        line1: "Founders don't want another web dashboard tab to check every morning.",
        line2: "Here is how we moved our entire [Workflow] into a 1-tap mobile flow:",
        bestFor: "Telegram/Slack bots, headless SaaS, mobile-first UX"
    },
    {
        id: "HOOK_24",
        category: "SYSTEMS",
        name: "The 3-Click Retention Law Hook",
        line1: "If your core product value doesn't happen within 3 clicks, a 4th feature won't save your retention.",
        line2: "Here is how we stripped our onboarding down to the studs:",
        bestFor: "Product-led growth, activation metrics, UX teardown"
    },

    // ==========================================
    // CATEGORY E: PURPLE COW & PATTERN INTERRUPTS (25–30)
    // ==========================================
    {
        id: "HOOK_25",
        category: "PURPLE_COW",
        name: "The Unhinged Experiment Hook",
        line1: "We did something completely counter-intuitive last week: we killed our [Standard Channel].",
        line2: "Here is what we replaced it with (and the 7-day data):",
        bestFor: "Killing SEO blogs, unconventional growth experiments, bold pivots"
    },
    {
        id: "HOOK_26",
        category: "PURPLE_COW",
        name: "The Industry Dirty Secret Hook",
        line1: "The dirty secret of the $[X]B [Industry] market:",
        line2: "Nobody actually wants [Standard Deliverable]—they just want [Real Outcome].",
        bestFor: "Challenging industry norms, agency critiques, SaaS bloat"
    },
    {
        id: "HOOK_27",
        category: "PURPLE_COW",
        name: "The Intern Trap Hook",
        line1: "Paying $5,000/month to sound like a corporate intern is a rite of passage for Seed founders.",
        line2: "Here is why traditional ghostwriting is broken:",
        bestFor: "Positioning VoiceSpread against human agencies and generic AI tools"
    },
    {
        id: "HOOK_28",
        category: "PURPLE_COW",
        name: "The Silent Buyer Hook",
        line1: "Your highest-ticket enterprise buyers will never click 'Like' on your LinkedIn posts.",
        line2: "Here is what they actually do in private (and how to optimize for it):",
        bestFor: "Dark social, PDF saves, executive buyer behavior"
    },
    {
        id: "HOOK_29",
        category: "PURPLE_COW",
        name: "The Unfair Mechanism Hook",
        line1: "The biggest unfair advantage in B2B right now isn't a bigger sales team.",
        line2: "It’s [Specific Mechanism]. Here is how it works:",
        bestFor: "Voice-to-authority pipelines, founder-led growth, AI leverage"
    },
    {
        id: "HOOK_30",
        category: "PURPLE_COW",
        name: "The Single Metric Obsession Hook",
        line1: "We stopped tracking 10 different vanity KPIs and started obsessing over 1 metric: [Specific Metric].",
        line2: "It changed every decision we made this month:",
        bestFor: "Depth score, bookmark saves, edit distance, activation rate"
        },

    // ==========================================
    // CATEGORY F: TENSION-REVERSAL & EXECUTIVE STATUS HOOKS (31–42)
    // ==========================================
    {
        id: "HOOK_31",
        category: "CONTRARIAN",
        name: "The Commercial Suicide Hook",
        line1: "We deleted [Common Friction/Wall] from our product.",
        line2: "Our lead investor called it commercial suicide:",
        bestFor: "Zero-friction sandbox, killing paywalls, bold product pivots"
    },
    {
        id: "HOOK_32",
        category: "CONTRARIAN",
        name: "The Closed Zero Deals Hook",
        line1: "[Standard GTM/Sales Practice] is completely broken.",
        line2: "We closed zero deals until we stopped pitching [Buyer Title]:",
        bestFor: "Enterprise sales shifts, bottom-up PLG, unbundling"
    },
    {
        id: "HOOK_33",
        category: "CONTRARIAN",
        name: "The Truth Email Hook",
        line1: "[Common Feedback/Survey Tool] is completely useless.",
        line2: "Here is the 1 direct question that saved [X%] of our revenue:",
        bestFor: "Churn reduction, exit surveys, direct founder emails"
    },
    {
        id: "HOOK_34",
        category: "METRICS",
        name: "The Accidental Channel Hook",
        line1: "We spent $0 on paid ads last quarter.",
        line2: "And acquired [X] verified engineers in 48 hours:",
        bestFor: "Engineering-as-marketing, CLI micro-tools, GitHub distribution"
    },
    {
        id: "HOOK_35",
        category: "PURPLE_COW",
        name: "The Side-Window PLG Hook",
        line1: "Stop pitching enterprise [Executive Title].",
        line2: "Let end-users sneak you in through the side window:",
        bestFor: "Bottom-up Chrome extensions, $19/mo per-seat expensing"
    },
    {
        id: "HOOK_36",
        category: "SYSTEMS",
        name: "The SaaS Tax Kill Hook",
        line1: "We canceled $[X]/month in software subscriptions.",
        line2: "And replaced 3 bloated tools with 1 simple database view:",
        bestFor: "SaaS consolidation, internal Postgres views, Discord communities"
    },
    {
        id: "HOOK_37",
        category: "CONTRARIAN",
        name: "The 20-Second Value Hook",
        line1: "Your [X]-day free trial is leaking your best users.",
        line2: "Show value in 20 seconds before you demand an email:",
        bestFor: "Reverse free trials, interactive sandbox demos"
    },
    {
        id: "HOOK_38",
        category: "SYSTEMS",
        name: "The Unwritten Rule Hook",
        line1: "Most startups die from over-engineering, not competition.",
        line2: "The unwritten rule of early-stage velocity:",
        bestFor: "Technical debt, monolithic architectures, pg-boss background queues"
    },
    {
        id: "HOOK_39",
        category: "SYSTEMS",
        name: "The Monolith Defense Hook",
        line1: "You do not need a distributed microservice cluster.",
        line2: "Our monolith handled [X] million events without breaking a sweat:",
        bestFor: "Postgres consolidation, pgvector migrations, boring tech stack"
    },
    {
        id: "HOOK_40",
        category: "PURPLE_COW",
        name: "The Inbound Micro-Tool Hook",
        line1: "Sponsored posts are a tax on uninspired products.",
        line2: "Build single-purpose tools that solve real terminal bottlenecks:",
        bestFor: "Developer-led growth, open source tools, organic GitHub reach"
    },
    {
        id: "HOOK_41",
        category: "STORY",
        name: "The Direct Founder Audit Hook",
        line1: "Automated surveys collect polite corporate lies.",
        line2: "Here is what happened when I emailed [X] churned users directly:",
        bestFor: "Founder-led retention, authentic customer conversations"
    },
    {
        id: "HOOK_42",
        category: "METRICS",
        name: "The Friction Paradox Hook",
        line1: "We raised our prices by [X]% and lost 60% of signups.",
        line2: "Net revenue jumped 2.4x because the tire-kickers left:",
        bestFor: "SaaS pricing power, eliminating cheap tiers, upfront fees"
    }
];

export function getHooksPromptBlock(context?: string): string {
  let list = MASTER_B2B_HOOKS;
  if (context) {
    const isOccasion = /diwali|deepavali|holi|christmas|xmas|new year|thanksgiving|milestone|anniversary|celebrat/i.test(context);
    const isTech = /code|syntax|git|sql|database|api|architecture|debugging|postgres|backend|wrapper|serverless/i.test(context);
    const isSales = /sales|outreach|calendly|lead|cold|pipeline|demo|buyer|client/i.test(context);
    const isProduct = /feature|onboarding|retention|product|growth|churn|metrics|telegram|dashboard/i.test(context);

    if (isOccasion) {
      return `
AVAILABLE MASTER HOOK TEMPLATES (OCCASION / MILESTONE):
- [HOOK_OCCASION_1] Line 1: "Wishing our incredible community and team a Happy [Occasion]." | Line 2: "3 things building in public taught me about gratitude this year:"
- [HOOK_OCCASION_2] Line 1: "Real momentum isn’t about shipping features on holidays." | Line 2: "It’s about pausing to thank the first 100 people who believed in your craft:"
- [HOOK_OCCASION_3] Line 1: "As we celebrate [Occasion], here is my biggest founder takeaway." | Line 2: "What light and perseverance actually mean when you’re building from 0 to 1:"

HOOK RULES:
1. Select the best matching Occasion Hook ID above for the founder's holiday/milestone celebration.
2. Replace [Bracketed Variables] with the specific occasion name (e.g., Diwali, New Year, Milestone).
3. Express genuine leadership gratitude, warmth, and reflection. NEVER use negative phrasing like "We deleted [Occasion]" or "Sending [Occasion] is the fastest way to get ignored".
4. Keep Line 1 + Line 2 under 180 characters with a blank line between them.
`;
    }

    if (isTech) {
      list = MASTER_B2B_HOOKS.filter(h => h.category === 'SYSTEMS' || h.category === 'CONTRARIAN' || h.category === 'METRICS');
    } else if (isSales) {
      list = MASTER_B2B_HOOKS.filter(h => h.category === 'PURPLE_COW' || h.category === 'CONTRARIAN' || h.id === 'HOOK_02');
    } else if (isProduct) {
      list = MASTER_B2B_HOOKS.filter(h => h.category === 'CONTRARIAN' || h.category === 'STORY' || h.category === 'PURPLE_COW');
    }
  }
  // Provide a curated set of 6 distinct archetypal hooks so the LLM has distinct templates for each generated archetype
  const selected = list.slice(0, 6);

  return `
AVAILABLE MASTER HOOK TEMPLATES:
${selected.map(
  (h) => `- [${h.id}] (${h.category}) Line 1: "${h.line1}" | Line 2: "${h.line2}"`
).join('\n')}

HOOK RULES:
1. Select the best matching Hook ID from above for each archetype. Every archetype MUST use a different hook template!
2. Replace [Bracketed Variables] using the EXACT specific nouns, tools, and numbers spoken by the founder.
3. Keep Line 1 strictly <55 characters so it never cuts off awkwardly on mobile screens.
4. Line 2 MUST create an open loop ending with a colon ':' right before the fold.
`;
}
