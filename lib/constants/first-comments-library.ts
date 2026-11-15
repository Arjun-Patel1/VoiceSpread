// lib/constants/first-comments-library.ts

export interface FirstCommentTemplate {
    id: string;
    category: "TECH_ARCHITECTURE" | "GTM_OUTBOUND" | "FOUNDER_WORKFLOW";
    hasLink: boolean;
    template: string;
    bestFor: string;
}

export const MASTER_FIRST_COMMENTS: FirstCommentTemplate[] = [
    // ==========================================
    // TYPE A: TECHNICAL & ARCHITECTURE POSTS (1–10)
    // ==========================================
    {
        id: "COMMENT_01",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "One technical detail I left out of the post: when running [Specific Tool, e.g., pg-boss queues inside Postgres], make sure you set up automatic archiving after 7 days so your active table stays sub-10ms.",
        bestFor: "Database queues, Postgres, backend optimization"
    },
    {
        id: "COMMENT_02",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "For the engineers asking about concurrency in this setup: we use atomic row-level state transitions (UPDATE ... WHERE status = 'APPROVED') so two workers can never double-fire the same job.",
        bestFor: "Distributed systems, worker queues, state machines"
    },
    {
        id: "COMMENT_03",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "If anyone wants to see the exact Prisma schema or config we use to run this [Specific Architecture] in production, reply 'SCHEMA' below and I'll drop the raw snippet right here (ungated).",
        bestFor: "Prisma schemas, database design, zero-Redis setups"
    },
    {
        id: "COMMENT_04",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "Actual unit economics breakdown for the curious: [Tool 1] ($25/mo) + [Tool 2] ($0.002/run) + deterministic serverless rendering ($0) = ~[X]% gross margin at production scale.",
        bestFor: "SaaS gross margins, cloud cost breakdowns, AI unit economics"
    },
    {
        id: "COMMENT_05",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "Quick latency tip if you build a similar pipeline: pre-load your static assets and font buffers in memory outside the serverless handler to cut cold-start render times by ~60%.",
        bestFor: "Satori rendering, Next.js serverless functions, performance"
    },
    {
        id: "COMMENT_06",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "Important caveat on the architecture above: this boring setup handles up to ~50k jobs/day effortlessly. Until you cross that volume, provisioning a separate cluster is pure resume-driven development.",
        bestFor: "Monolith vs. microservices, scaling thresholds"
    },
    {
        id: "COMMENT_07",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "Curious for the CTOs and technical founders reading this: what is the single hardest part of keeping LLM latency and token costs predictable in your stack right now?",
        bestFor: "AI engineering, LLM orchestration, token optimization"
    },
    {
        id: "COMMENT_08",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "How we handle retries without adding external message brokers: exponential backoff with jitter written directly into the database worker loop.",
        bestFor: "Resilience, API rate limits, webhook handling"
    },
    {
        id: "COMMENT_09",
        category: "TECH_ARCHITECTURE",
        hasLink: true,
        template: "We built this exact deterministic pipeline to power VoiceSpread under the hood. If you want to see how it turns a 60s voice note into a 5-slide PDF carousel in 12 seconds, test the live engine here: [Link]",
        bestFor: "Building in public, VoiceSpread architecture showcase"
    },
    {
        id: "COMMENT_10",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "Rule of thumb we enforce in code reviews: if a new dependency adds another dashboard to monitor or another bill to pay before $10k MRR, the PR gets rejected.",
        bestFor: "Lean engineering culture, cutting SaaS sprawl"
    },

    // ==========================================
    // TYPE B: GTM, SALES & OUTBOUND POSTS (11–20)
    // ==========================================
    {
        id: "COMMENT_11",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "If you want to test the 60-second teardown strategy from the post, here is the exact timing I use: 0:00–0:15 (Specific observation on their product), 0:15–0:45 (The 1 bottleneck), 0:45–0:60 (The fix, zero pitch).",
        bestFor: "Audio/video teardowns, replacing cold Calendly links"
    },
    {
        id: "COMMENT_12",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "Raw numbers from our last outbound sprint: 20 cold emails with a calendar link = 0 bookings. 15 custom 60-second teardowns with zero ask = 9 replies and 4 qualified founder calls.",
        bestFor: "Outbound split tests, conversion metrics"
    },
    {
        id: "COMMENT_13",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "One crucial rule if you try this outreach play: never end with 'Let me know if you have 15 mins.' End with 'Hope that's useful—happy to send over the raw diagram if your team wants it.'",
        bestFor: "High-status sales psychology, zero-pressure CTAs"
    },
    {
        id: "COMMENT_14",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "The wildest part of shifting from SEO blogs to 5-slide PDF carousels? Two prospects told us this week they booked a call because their co-founder dropped screenshots of Slide 3 into their internal Slack.",
        bestFor: "Dark social, killing SEO blogs, PDF carousels"
    },
    {
        id: "COMMENT_15",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "How to tell if your content is generating 'dark social' pipeline: check your Saves-to-Likes ratio. Once Saves cross 15% of Likes, technical buyers are forwarding your frameworks internally.",
        bestFor: "Depth score, bookmark saves vs. vanity likes"
    },
    {
        id: "COMMENT_16",
        category: "GTM_OUTBOUND",
        hasLink: true,
        template: "PS: We built VoiceSpread specifically to turn 60-second founder voice memos into these high-save B2B carousels automatically. Run a free 360Brew positioning audit on your profile here: [Link]",
        bestFor: "Inbound pipeline via content, save-magnet strategy"
    },
    {
        id: "COMMENT_17",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "A question I always get on this: 'Doesn't personalized outbound take too much time?' Not when you speak it instead of typing it. You can dictate 160 words of deep tactical value in 60 seconds.",
        bestFor: "Founder-led sales efficiency, voice workflows"
    },
    {
        id: "COMMENT_18",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "If your inbound pipeline feels slow this month, audit your last 5 posts: how many were generic company announcements vs. tactical frameworks a buyer would actually bookmark?",
        bestFor: "B2B content mix, funnel balance (TOF/MOF/BOF)"
    },
    {
        id: "COMMENT_19",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "Notice there is no gated 'comment PDF to get the link' bait on this post. Putting your best playbooks directly in the slides builds 10x more goodwill with Series A/B buyers.",
        bestFor: "Anti-engagement-bait positioning, ungated playbooks"
    },
    {
        id: "COMMENT_20",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "For the founders doing founder-led sales right now: what is the #1 channel bringing you your highest-LTV customers this quarter?",
        bestFor: "GTM strategy, channel experiments"
    },

    // ==========================================
    // TYPE C: FOUNDER VOICE, UX & WORKFLOW POSTS (21–30)
    // ==========================================
    {
        id: "COMMENT_21",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "Why we moved our entire approval UX into Telegram instead of a web dashboard: 0 login friction, instant mobile push notifications, and 1-tap voice memo capture while walking.",
        bestFor: "Headless SaaS, Telegram bot UX, killing dashboards"
    },
    {
        id: "COMMENT_22",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "The rule we follow for founder-led content: if you cannot articulate the insight in a 45-second audio memo on your morning walk, the positioning is still too complicated.",
        bestFor: "Voice-to-content proof, dogfooding VoiceSpread"
    },
    {
        id: "COMMENT_23",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "The biggest breakthrough in our self-improving voice engine: tracking Levenshtein edit distance on every human edit so the model permanently learns which phrases you delete.",
        bestFor: "AI learning loops, voice authenticity, anti-slop"
    },
    {
        id: "COMMENT_24",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "Phrases we permanently hardcoded into our AI blacklist: 'delve', 'tapestry', 'testament', 'supercharge', and the classic 'It’s not about X, it’s about Y' contrast line. What AI phrase makes you cringe?",
        bestFor: "Critiquing generic AI slop and $5k/mo agencies"
    },
    {
        id: "COMMENT_25",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "If you struggle with blank-page perfectionism, try this tomorrow: open a voice recorder the second you hang up from a customer call and talk for 45 seconds about what they asked.",
        bestFor: "Overcoming writer's block, the 60-second rule"
    },
    {
        id: "COMMENT_26",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "We timed the old workflow vs. the new one: writing a post + formatting 5 slides in Canva took 48 minutes. Dictating a voice memo + clicking 'Approve' in Telegram took 52 seconds.",
        bestFor: "Time savings, founder leverage, Canva vs. Satori"
    },
    {
        id: "COMMENT_27",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "Why we deleted 40% of our settings page: founders don't want 25 knobs to tweak tone temperature. They want the system to scrape their website and sound like them out of the box.",
        bestFor: "Deleting features, onboarding simplicity, UX"
    },
    {
        id: "COMMENT_28",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "How we solved the 'AI doesn't know my product' problem: during onboarding, our engine scrapes your live landing page and technical docs so every post references your real features.",
        bestFor: "BrandBrain deep context, website scraping"
    },
    {
        id: "COMMENT_29",
        category: "FOUNDER_WORKFLOW",
        hasLink: true,
        template: "If you're tired of spending Sunday nights rewriting drafts or staring at a blank cursor, test our 60-second voice-to-authority engine at VoiceSpread: [Link]",
        bestFor: "Replacing agencies, founder personal branding"
    },
    {
        id: "COMMENT_31",
        category: "GTM_OUTBOUND",
        hasLink: false,
        template: "Why we killed the 14-day free trial: a mandatory $49 setup audit filters out 100% of API tire-kickers and forces immediate customer validation. If someone won't pay $49 to try your product, they will never pay $500 to keep it.",
        bestFor: "Paid onboarding, killing free trials, day-one profitability"
    },
    {
        id: "COMMENT_32",
        category: "TECH_ARCHITECTURE",
        hasLink: false,
        template: "The rule we follow for agent routers: if 80%+ of your extraction runs on small models (under 400ms), your unit economics stay locked even at millions of daily API calls.",
        bestFor: "Small models vs heavy LLMs, token cost reduction"
    },
    {
        id: "COMMENT_30",
        category: "FOUNDER_WORKFLOW",
        hasLink: false,
        template: "Every software product should pass the 'Walking Coffee Test': can your user complete their core daily action with one thumb while walking to grab coffee?",
        bestFor: "Mobile-first design, product philosophy"
    }
];

export function getFirstCommentsPromptBlock(context?: string): string {
  let list = MASTER_FIRST_COMMENTS;
  if (context) {
    const isPricing = /pricing|trial|setup\s*fee|audit\s*fee|paid\s*onboarding|churn|tire[- ]?kickers|monetization|\$49|\$500/i.test(context);
    const isLLMInference = /router|small\s*model|token\s*bill|inference|frontier\s*model|groq|flash|json\s*parsing/i.test(context);
    const isHeadlessChat = /telegram|slack|headless|inline\s*button|chat-native|analytics\s*dashboard/i.test(context);
    const isEdgeDB = /vector\s*db|sqlite|embedding|pinecone|edge\s*database|40mb/i.test(context);
    const isOutbound = /cold\s*email|teardown|outreach|loom|sequence|open\s*rates|10k\s*emails/i.test(context);
    const isTech = /code|syntax|git|sql|database|api|architecture|debugging|postgres|backend|wrapper|serverless/i.test(context);

    if (isPricing) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.id === 'COMMENT_31' || fc.category === 'GTM_OUTBOUND');
    } else if (isLLMInference) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.id === 'COMMENT_32' || fc.id === 'COMMENT_07' || fc.category === 'TECH_ARCHITECTURE');
    } else if (isHeadlessChat) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.id === 'COMMENT_21' || fc.category === 'FOUNDER_WORKFLOW');
    } else if (isEdgeDB) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.id === 'COMMENT_03' || fc.id === 'COMMENT_04' || fc.category === 'TECH_ARCHITECTURE');
    } else if (isOutbound) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.category === 'GTM_OUTBOUND');
    } else if (isTech) {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.category === 'TECH_ARCHITECTURE');
    } else {
      list = MASTER_FIRST_COMMENTS.filter(fc => fc.category === 'FOUNDER_WORKFLOW');
    }
  }
  // Keep top 2 most relevant first comments to guarantee strict token budget compliance
  const selected = list.slice(0, 2);

  return `
AVAILABLE CONTEXTUAL FIRST COMMENTS:
${selected.map(
  (fc) => `- [${fc.id}]: "${fc.template}"`
).join('\n')}

FIRST COMMENT RULES:
1. Select 1 matching First Comment ID.
2. Replace [Bracketed Variables] with exact tools and metrics from post.
`;
}
