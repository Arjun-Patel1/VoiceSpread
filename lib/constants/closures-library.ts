// lib/constants/closures-library.ts

export interface ClosureTemplate {
    id: string;
    category: "PRODUCT_ENG" | "GTM_SALES" | "FOUNDER_VOICE" | "CAROUSEL_SAVE";
    signOff: string;
    ctaQuestion: string;
    bestFor: string;
}

export const MASTER_B2B_CLOSURES: ClosureTemplate[] = [
    // ==========================================
    // GROUP 1: PRODUCT, UX & ENGINEERING (1–8)
    // ==========================================
    {
        id: "CLOSE_01",
        category: "PRODUCT_ENG",
        signOff: "Velocity isn't how many features you ship—it's how much friction you subtract.",
        ctaQuestion: "What is the last feature or tool you deleted from your stack that actually improved retention?",
        bestFor: "Deleting features, cutting bloat, simplifying UX"
    },
    {
        id: "CLOSE_02",
        category: "PRODUCT_ENG",
        signOff: "If your software requires a 20-minute tutorial, you didn't build a product—you built chores.",
        ctaQuestion: "Are you still building full web dashboards for every workflow, or moving toward chat-native/headless UX?",
        bestFor: "Telegram/Slack workflows, no-dashboard SaaS, onboarding speed"
    },
    {
        id: "CLOSE_03",
        category: "PRODUCT_ENG",
        signOff: "Premature architecture is the fastest way to kill early-stage velocity. Keep the database boring.",
        ctaQuestion: "Where do you draw the line between 'boring reliable tech' and provisioning a specialized microservice?",
        bestFor: "Postgres/Supabase, pg-boss queues, avoiding Redis/microservice sprawl"
    },
    {
        id: "CLOSE_04",
        category: "PRODUCT_ENG",
        signOff: "If the core engine isn't undeniable in 3 clicks, adding a 4th button won't save your churn.",
        ctaQuestion: "If you had to delete 30% of your product's settings page today, what goes first?",
        bestFor: "Product-led growth, onboarding completion, activation metrics"
    },
    {
        id: "CLOSE_05",
        category: "PRODUCT_ENG",
        signOff: "Boring infrastructure is what lets you survive the margin squeeze that kills typical AI wrappers.",
        ctaQuestion: "What’s the most over-engineered part of the typical AI startup stack you see right now?",
        bestFor: "AI unit economics, 98% gross margins, lean infrastructure"
    },
    {
        id: "CLOSE_06",
        category: "PRODUCT_ENG",
        signOff: "Every extra click in a daily workflow costs you 20% of your active weekly retention.",
        ctaQuestion: "Where are new users dropping off most often in your current onboarding flow?",
        bestFor: "User retention, UX teardowns, activation bottlenecks"
    },
    {
        id: "CLOSE_07",
        category: "PRODUCT_ENG",
        signOff: "Stop adding settings toggles to mask weak product positioning.",
        ctaQuestion: "Do your users actually use your advanced settings, or do 95% stick to the defaults?",
        bestFor: "Opinionated software design, default configurations"
    },
    {
        id: "CLOSE_08",
        category: "PRODUCT_ENG",
        signOff: "Ship the deterministic workflow first. Add the fancy AI layer only where human judgment bottlenecks.",
        ctaQuestion: "How much of your backend pipeline is deterministic code vs. raw LLM calls?",
        bestFor: "Hybrid AI architecture, Satori rendering, state machines"
    },

    // ==========================================
    // GROUP 2: GTM, OUTBOUND & SALES PIPELINE (9–16)
    // ==========================================
    {
        id: "CLOSE_09",
        category: "GTM_SALES",
        signOff: "If you want attention from high-status buyers, lead with a 60-second teardown—not an ask on their calendar.",
        ctaQuestion: "Be honest: when was the last time you actually clicked a cold Calendly link from a stranger?",
        bestFor: "Cold outbound, replacing Calendly links, audio/video teardowns"
    },
    {
        id: "CLOSE_10",
        category: "GTM_SALES",
        signOff: "Stop optimizing for college-student likes. Start optimizing for CTO bookmarks.",
        ctaQuestion: "Are your highest-ticket deals coming from high-reach viral posts, or quiet dark-social shares in Slack?",
        bestFor: "Vanity metrics vs. enterprise pipeline, dark social, depth score"
    },
    {
        id: "CLOSE_11",
        category: "GTM_SALES",
        signOff: "B2B buyers don't read 2,500-word SEO essays during work hours. They screenshot tactical frameworks.",
        ctaQuestion: "If you killed your corporate SEO blog tomorrow, would your inbound demo pipeline actually notice?",
        bestFor: "Killing SEO blogs, tactical carousels, inbound pipeline"
    },
    {
        id: "CLOSE_12",
        category: "GTM_SALES",
        signOff: "High-ticket trust is built in the saves folder, not the likes counter.",
        ctaQuestion: "How are you tracking 'dark social' shares (Slack and Teams forwards) in your attribution right now?",
        bestFor: "B2B attribution, word-of-mouth growth, executive buyers"
    },
    {
        id: "CLOSE_13",
        category: "GTM_SALES",
        signOff: "Don't pitch the tool on touchpoint one. Diagnose the bottleneck for free.",
        ctaQuestion: "What is converting better for your team right now: written cold outbound or personalized teardown assets?",
        bestFor: "Sales outreach, founder-led sales, conversion rates"
    },
    {
        id: "CLOSE_14",
        category: "GTM_SALES",
        signOff: "Your best enterprise prospects will lurk for 60 days without ever clicking 'Like' before they DM you.",
        ctaQuestion: "How many of your recent closed-won customers mentioned reading your posts without ever engaging publicly?",
        bestFor: "Silent buyers, enterprise sales cycles, founder authority"
    },
    {
        id: "CLOSE_15",
        category: "GTM_SALES",
        signOff: "Features get you compared on a spreadsheet. Contrarian conviction gets you bought on the first call.",
        ctaQuestion: "What is the #1 objection you’re hearing from B2B buyers on discovery calls this month?",
        bestFor: "Sales positioning, overcoming objections, deal autopsies"
    },
    {
        id: "CLOSE_16",
        category: "GTM_SALES",
        signOff: "Ungate your best playbooks directly in the feed. Technical buyers hate lead-capture forms.",
        ctaQuestion: "Are you still gating PDFs behind email forms, or giving away the full framework upfront?",
        bestFor: "Lead generation, ungated content, developer/founder marketing"
    },

    // ==========================================
    // GROUP 3: FOUNDER BRANDING, VOICE & AGENCIES (17–24)
    // ==========================================
    {
        id: "CLOSE_17",
        category: "FOUNDER_VOICE",
        signOff: "Stop forcing yourself to be a full-time copywriter. Treat your spoken thoughts as the source code.",
        ctaQuestion: "Where do your sharpest startup insights hit you—staring at a blank Google Doc, or away from the desk?",
        bestFor: "Voice-to-content workflows, founder extraction bottleneck"
    },
    {
        id: "CLOSE_18",
        category: "FOUNDER_VOICE",
        signOff: "If a ghostwriting tool doesn't capture your raw spoken rhythm, it will always produce corporate noise.",
        ctaQuestion: "Have you ever hired a ghostwriting agency? How long did it take before you started rewriting their drafts yourself?",
        bestFor: "Critiquing $5k/mo agencies, anti-slop positioning"
    },
    {
        id: "CLOSE_19",
        category: "FOUNDER_VOICE",
        signOff: "Capture the raw 60-second voice memo. Keep the edit under 30 seconds. Protect your actual tone at all costs.",
        ctaQuestion: "What’s the biggest bottleneck stopping you from posting consistently: lack of topics, or the friction of formatting?",
        bestFor: "Consistency vs. perfectionism, 60-second rule, founder workflow"
    },
    {
        id: "CLOSE_20",
        category: "FOUNDER_VOICE",
        signOff: "Readers don't suffer from content fatigue—they suffer from generic AI slop fatigue.",
        ctaQuestion: "What is the #1 dead giveaway phrase that makes you immediately scroll past an AI-written post?",
        bestFor: "Banned AI buzzwords, authenticity, learning loop"
    },
    {
        id: "CLOSE_21",
        category: "FOUNDER_VOICE",
        signOff: "Consistency beats perfectionism every single time—especially when buyers just want your real perspective.",
        ctaQuestion: "How much time a week do you currently spend turning internal company lessons into public content?",
        bestFor: "Building in public, founder habits, overcoming writer's block"
    },
    {
        id: "CLOSE_22",
        category: "FOUNDER_VOICE",
        signOff: "Never outsource your contrarian conviction to someone who hasn't talked to your customers.",
        ctaQuestion: "Do your best-performing posts come from planned content calendars or spontaneous post-call rants?",
        bestFor: "Founder authenticity, customer call insights"
    },
    {
        id: "CLOSE_23",
        category: "FOUNDER_VOICE",
        signOff: "An AI agent is only as smart as the product context and human edits you feed back into it.",
        ctaQuestion: "How are you injecting your company's real documentation and voice into your internal AI workflows?",
        bestFor: "BrandBrain context injection, Levenshtein edit distance learning loop"
    },
    {
        id: "CLOSE_24",
        category: "FOUNDER_VOICE",
        signOff: "Spend 60 seconds speaking the insight. Spend the rest of your day building the company.",
        ctaQuestion: "If you could automate one repetitive marketing chore off your plate this week, what would it be?",
        bestFor: "Founder leverage, time savings, automation"
    },

    // ==========================================
    // GROUP 4: SAVE-MAGNET / CAROUSEL CLOSURES (25–30)
    // ==========================================
    {
        id: "CLOSE_25",
        category: "CAROUSEL_SAVE",
        signOff: "Build save-magnets, not encyclopedias.",
        ctaQuestion: "🔖 Bookmark this 5-slide breakdown so you have the architecture handy next time you scope a build.",
        bestFor: "Technical architecture carousels, system blueprints"
    },
    {
        id: "CLOSE_26",
        category: "CAROUSEL_SAVE",
        signOff: "Steal the framework above before your next sprint.",
        ctaQuestion: "Forward this carousel to your CTO or Co-founder if you’re auditing your stack this quarter.",
        bestFor: "Engineering checklists, cost breakdowns, team workflows"
    },
    {
        id: "CLOSE_27",
        category: "CAROUSEL_SAVE",
        signOff: "Execution is in the details on Slide 4.",
        ctaQuestion: "🔖 Save this playbook to your bookmarks—which of the 5 steps breaks most often in your current workflow?",
        bestFor: "Step-by-step tactical playbooks, GTM sequences"
    },
    {
        id: "CLOSE_28",
        category: "CAROUSEL_SAVE",
        signOff: "Keep the system simple enough to fit on 5 slides.",
        ctaQuestion: "Bookmark this checklist for your next product launch—or drop a comment if you want the raw schema.",
        bestFor: "Launch playbooks, database schemas, onboarding checklists"
    },
    {
        id: "CLOSE_29",
        category: "CAROUSEL_SAVE",
        signOff: "Don't just read the framework—run the split test this week.",
        ctaQuestion: "🔖 Save this post so you can compare your numbers against Slide 3 next Friday.",
        bestFor: "Data experiments, conversion benchmarks, split tests"
    },
        {
        id: "CLOSE_30",
        category: "CAROUSEL_SAVE",
        signOff: "Swipe through to Slide 5 for the exact implementation rules.",
        ctaQuestion: "Which slide in this breakdown disagrees most with how your industry usually operates?",
        bestFor: "Contrarian carousels, old way vs. new way comparisons"
    },

    // ==========================================
    // GROUP 5: DOMAIN-SPECIFIC B2B CLOSURES (31–36)
    // ==========================================
    {
        id: "CLOSE_31",
        category: "PRODUCT_ENG",
        signOff: "Velocity isn't how many features you ship—it's how much friction you subtract.",
        ctaQuestion: "Does your product drop visitors straight into an interactive sandbox, or are you still forcing users through a 14-day trial form? #B2BSaaS",
        bestFor: "Sandbox onboarding, zero signup wall, interactive demos"
    },
    {
        id: "CLOSE_32",
        category: "GTM_SALES",
        signOff: "Building high-utility tools beats running ad spend every single time.",
        ctaQuestion: "Are you still paying for sponsored ads, or generating inbound pipeline with free single-purpose engineering tools? #B2BSaaS",
        bestFor: "Engineering-as-marketing, CLI micro-tools, developer acquisition"
    },
    {
        id: "CLOSE_33",
        category: "GTM_SALES",
        signOff: "If your GTM requires procurement approval, your startup moves at enterprise speed.",
        ctaQuestion: "Are you selling top-down to VP buyers, or landing bottom-up through individual corporate card expensing? #B2BSaaS",
        bestFor: "Bottom-up PLG, unbundled tools, bypassing enterprise procurement"
    },
    {
        id: "CLOSE_34",
        category: "PRODUCT_ENG",
        signOff: "Automated exit surveys give you excuses. Direct founder conversations give you the roadmap.",
        ctaQuestion: "When high-tier accounts churn, do you send an automated Typeform or personally ask what single task failed? #B2BSaaS",
        bestFor: "Churn reduction, diagnostic retention audits, founder-led support"
    },
    {
        id: "CLOSE_35",
        category: "PRODUCT_ENG",
        signOff: "Every extra SaaS subscription is an unforced tax on your engineering focus.",
        ctaQuestion: "Are you paying hundreds a month for separate roadmap tools, or consolidating feedback into a simple Postgres table? #B2BSaaS",
        bestFor: "SaaS tool consolidation, Discord community, internal Postgres views"
    },
    {
        id: "CLOSE_36",
        category: "PRODUCT_ENG",
        signOff: "Building boring background automation beats expanding payroll every single time.",
        ctaQuestion: "Where do you draw the line between hiring more support reps and automating the failure loop in code? #B2BSaaS",
        bestFor: "Background queues, pg-boss, dead-letter retries, capital efficiency"
    },
    {
        id: "CLOSE_37",
        category: "UNIT_ECONOMICS" as any,
        signOff: "If someone won't pay $50 to test your tool, they will never pay $500 to keep it.",
        ctaQuestion: "Are you still funding tire-kickers with free trials, or are you charging for onboarding setup audits? #B2BSaaS",
        bestFor: "Paid onboarding audits, killing 14-day free trials, day-1 unit profitability"
    },
    {
        id: "CLOSE_38",
        category: "PRODUCT_ENG",
        signOff: "If your software requires a 20-minute onboarding call to show someone the UI, you didn't build a product—you built chores.",
        ctaQuestion: "Would your executive users prefer another browser dashboard or an interactive bot in their existing messaging app? #ProductUX",
        bestFor: "Headless chat UX, Telegram inline buttons, deleting dashboards"
    },
    {
        id: "CLOSE_39",
        category: "PRODUCT_ENG",
        signOff: "Stop using a sledgehammer to crack a peanut. Route high-frequency tasks to low-latency models.",
        ctaQuestion: "Where does your production pipeline actually require frontier reasoning vs. simple deterministic extraction? #AIEngineering",
        bestFor: "Agent routers, Groq/Flash inference, token cost reduction"
    },
    {
        id: "CLOSE_40",
        category: "FOUNDER_VOICE",
        signOff: "People don’t want polished marketing speak. They want the founder’s real, unfiltered brain.",
        ctaQuestion: "Are you still paying five grand a month for agency fluff, or documenting raw operational lessons in your own voice? #FounderLedGrowth",
        bestFor: "Firing ghostwriting agencies, founder-led growth, raw voice notes"
    },
    {
        id: "CLOSE_41",
        category: "PRODUCT_ENG",
        signOff: "Stop optimizing for Netflix scale before you even hit $10k MRR. Build the monolith first.",
        ctaQuestion: "How many microservices is your team currently running: A) 1 modular monolith B) 5+ distributed services? #Engineering",
        bestFor: "Tearing down microservices, Postgres monolith, Kubernetes minimalism"
    },
    {
        id: "CLOSE_42",
        category: "GTM_SALES",
        signOff: "A working product link and live Stripe dashboard beats a 20-slide pitch deck every single time.",
        ctaQuestion: "When raising from technical angels: do you send a polished PDF deck or a live read-only telemetry link? #Startups",
        bestFor: "Loom pitch, telemetry pitching vs Canva decks, angel fundraising"
    },
    {
        id: "CLOSE_43",
        category: "UNIT_ECONOMICS" as any,
        signOff: "Align your pricing with the leverage you create, not team headcount.",
        ctaQuestion: "Does your pricing model punish your own revenue as your customer’s team gets more efficient? #B2BSaaS",
        bestFor: "Per-seat pricing traps, usage-based leverage, AI monetization"
    },
    {
        id: "CLOSE_44",
        category: "PRODUCT_ENG",
        signOff: "Technical buyers don’t trust adjectives. They trust architecture.",
        ctaQuestion: "Do you put your API docs and schema on your homepage, or are you still relying on fluffy marketing copy? #DeveloperTools",
        bestFor: "Technical documentation as sales page, API docs, developer marketing"
    }
];

export function getClosuresPromptBlock(context?: string): string {
  let list = MASTER_B2B_CLOSURES;
  if (context) {
    const isAntiAgency = /agency|five\s*grand|ghostwriting|voice\s*rant|unfiltered\s*brain|morning\s*walk/i.test(context);
    const isMonolith = /microservice|kubernetes|pg-boss|monolith|self-harm|twelve\s*microservices|redis/i.test(context);
    const isLoomPitch = /pitch\s*deck|canva|angel|stripe\s*dashboard|supabase|loom|forty-eight\s*hours/i.test(context);
    const isPerSeat = /per-seat|headcount|leverage|marketers|five\s*marketers|outcome\s*tier/i.test(context);
    const isTechDocs = /heatmap|hero\s*copy|architecture\s*doc|webhook\s*diagram|adjectives|trust\s*architecture/i.test(context);
    const isPricingSpecific = !isPerSeat && /paid\s*onboarding|audit\s*fee|\$49|\$499|\$350|pricing|monetization|financial\s*suicide.*trial|tire[- ]?kickers/i.test(context);
    const isChatUX = /telegram|slack|inline\s*button|headless|browser\s*tab|dashboard.*chore|built\s*chores/i.test(context);
    const isLLMInference = /router|gemini\s*flash|groq|heavy\s*llm|token\s*bill|frontier\s*model|sledgehammer|peanut/i.test(context);
    const isSandbox = !isPricingSpecific && !isChatUX && !isLLMInference && !isPerSeat && !isAntiAgency && /sandbox|interactive\s*demo|signup\s*wall/i.test(context);
    const isMicroTools = /micro-tools|cli|engineering-as-marketing|observability|github|sponsored\s*posts/i.test(context);
    const isBottomUp = /chrome\s*extension|corporate\s*card|procurement|unbundled|enterprise/i.test(context);
    const isChurn = /churn|retention|exit\s*survey|feedback|nrr/i.test(context);
    const isConsolidation = /discord|postgres|consolidat|subscription|saas\s*tax|390/i.test(context);
    const isAutomation = /dead-letter|worker|payroll|aws|automation/i.test(context);

    if (isAntiAgency) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_40' || c.id === 'CLOSE_08');
    } else if (isMonolith) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_41' || c.id === 'CLOSE_02');
    } else if (isLoomPitch) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_42' || c.id === 'CLOSE_14');
    } else if (isPerSeat) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_43' || c.id === 'CLOSE_06');
    } else if (isTechDocs) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_44' || c.id === 'CLOSE_01');
    } else if (isPricingSpecific) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_37' || c.id === 'CLOSE_06');
    } else if (isChatUX) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_38' || c.id === 'CLOSE_01');
    } else if (isLLMInference) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_39' || c.id === 'CLOSE_03');
    } else if (isSandbox) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_31' || c.id === 'CLOSE_01' || c.id === 'CLOSE_06');
    } else if (isChatUX) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_38' || c.id === 'CLOSE_01');
    } else if (isLLMInference) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_39' || c.id === 'CLOSE_03');
    } else if (isSandbox) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_31' || c.id === 'CLOSE_01' || c.id === 'CLOSE_06');
    } else if (isMicroTools) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_32' || c.id === 'CLOSE_11' || c.id === 'CLOSE_16');
    } else if (isBottomUp) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_33' || c.id === 'CLOSE_14' || c.id === 'CLOSE_15');
    } else if (isChurn) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_34' || c.id === 'CLOSE_06' || c.id === 'CLOSE_04');
    } else if (isConsolidation) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_35' || c.id === 'CLOSE_01' || c.id === 'CLOSE_03');
    } else if (isAutomation) {
      list = MASTER_B2B_CLOSURES.filter(c => c.id === 'CLOSE_36' || c.id === 'CLOSE_03' || c.id === 'CLOSE_05');
    } else {
      const isTech = /code|syntax|git|sql|database|api|architecture|debugging|postgres|backend|wrapper|serverless/i.test(context);
      const isSales = /sales|outreach|calendly|lead|cold|pipeline|demo|buyer|client/i.test(context);
      const isProduct = /feature|onboarding|retention|product|growth|churn|metrics|telegram|dashboard/i.test(context);

      if (isTech || isProduct) {
        list = MASTER_B2B_CLOSURES.filter(c => c.category === 'PRODUCT_ENG' || c.category === 'CAROUSEL_SAVE');
      } else if (isSales) {
        list = MASTER_B2B_CLOSURES.filter(c => c.category === 'GTM_SALES' || c.category === 'CAROUSEL_SAVE');
      } else {
        list = MASTER_B2B_CLOSURES.filter(c => c.category === 'FOUNDER_VOICE' || c.category === 'CAROUSEL_SAVE');
      }
    }
  }
  const selected = list.slice(0, 3);

  return `
AVAILABLE MASTER CLOSURES & CTAS:
${selected.map(
  (c) => `- [${c.id}]: Sign-off: "${c.signOff}"\n  CTA Question: "${c.ctaQuestion}"`
).join('\n')}

CLOSURE RULES:
1. NEVER use generic "Thoughts?". Pick 1 Closure ID from above OR craft a 100% topic-locked peer question that queries the exact decision from the post.
2. Replace [Bracketed Variables] with exact tools and numbers from transcript.
3. MANDATORY FORMATTING: Separate the final aphorism and the CTA question with an explicit blank line (\n\n) so it doesn't bunch together on mobile screens.
`;
}
