import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';
import { evaluateXTweet } from '../lib/agents/x-critic';
import { buildSaveMagnetCarousel, CarouselData } from '../lib/visual-engine';
import { renderXTerminalCardPng, XTerminalCardParams } from '../lib/visual-engine-x';
import { parseTweetWeightedLength, safelyCompressTweet } from '../lib/x-text-validator';

const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';
const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
const localCasesDir = path.join(process.cwd(), 'local_test_data', 'cases');

if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
if (!fs.existsSync(localCasesDir)) fs.mkdirSync(localCasesDir, { recursive: true });

interface PillarConfig {
  pillarId: number;
  pillarName: string;
  headline: string;
  liveSignalRef: string;
  contrarianAngle: string;
  transcript: string;
  targetLinkedInArchetype: string;
  targetXFormat: string;
  themeColor: string;
  themeId: string;
  proofPill: string;
  linkedInText: string;
  firstComment: string;
  singleTweet: string;
  thread: string[];
  carouselSlides: Array<{
    slideNumber: number;
    tagline: string;
    headline: string;
    bodyText: string;
    bulletPoints?: string[];
  }>;
  terminalCardParams: XTerminalCardParams;
}

const FIVE_PILLARS: PillarConfig[] = [
  {
    pillarId: 1,
    pillarName: 'Anti-Agency & Voice-First Distribution',
    headline: 'Fire your $5,000/mo ghostwriting agency.',
    liveSignalRef: 'AI usage generates a fragile codebase (HN: 312 points)',
    contrarianAngle: 'If you need a copywriter to sound like you, your product is not sharp enough. Voice notes bypass prompt-engineering rot completely.',
    transcript: `Look... we paid a B2B ghostwriting agency $5,000 a month for two quarters. Everything they drafted sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs. We fired them last month. Now I just dictate 45-second raw voice rants on my morning walk. Inbound founder engagement jumped 300% in 30 days. People don't want polished marketing speak. They want the founder's real, unfiltered brain.`,
    targetLinkedInArchetype: 'contrarian',
    targetXFormat: 'FOUNDER_SCAR',
    themeColor: '#0A66C2',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● +300% INBOUND ENGAGEMENT',
    linkedInText: `We fired our $5k/mo ghostwriter.

Their corporate marketing slop cost us 6 months of pipeline:

Two quarters. $30,000 burned.

Every draft sounded like a junior intern running default ChatGPT prompts on 0.7 temperature. Zero understanding of our git diffs. Zero product scars.

Engineers smell the corporate fluff in 0.4 seconds.

Last month, we killed the retainer:
• Dictated 45-second raw audio rants on morning walks
• Extracted technical arguments directly from production git diffs
• Scaled inbound technical founder DMs by 300% in 30 days

Stop hiring agencies to translate your vision into corporate consensus.

Are you paying an agency to write posts you wouldn't sign your name to?`,
    firstComment: `One technical detail I left out of the post: when managing content workflows without an agency, make sure you pipe your git diff summaries straight into Slack so your weekly topics write themselves.`,
    singleTweet: `Fired our $5k/mo ghostwriting agency.

The delta:
• Agency burn: $5,000/mo → $0
• Input: 45s voice notes on morning walks
• Inbound DMs: +300% in 30 days

Engineers don't buy polished PR slop. They buy the founder's unfiltered scars.`,
    thread: [
      `We fired our $5,000/mo content agency last month. 🧵\n\nThey were running generic ChatGPT prompts on default settings. It was a balance-sheet bleed for zero technical signal.`,
      `The bottleneck isn't content volume. It's the absence of technical truth.\n\nCopywriters who don't read your git diffs write corporate fiction. Technical buyers smell the gap in 0.5 seconds.`,
      `The production fix: Close the loop between code diffs and executive voice.\n\nStop outsourcing authority. Record 45-second raw voice notes while walking. Ingest straight into deterministic pipelines.`,
      `The empirical shift:\n• Agency Burn: $5,000/mo → $0\n• Creation Tax: 4 hrs/wk → 45 seconds\n• Founder Inbound Lift: +300% in 30 days\n\nRelevance, not volume, builds the only sustainable distribution moat.`,
      `Bookmark this: If your content needs agency polish, your product isn't sharp enough.\n\nA 45-second raw voice note outperforms a $5k/mo agency retainer every single time.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'EXECUTIVE DISTRIBUTION',
        headline: 'Fire your $5,000/mo ghostwriter.',
        bodyText: 'How 45-second morning voice notes replaced agency fluff with 300% higher founder engagement.'
      },
      {
        slideNumber: 2,
        tagline: 'THE AGENCY TRAP',
        headline: 'Generic Prompts & Zero Product Scars',
        bodyText: 'Ghostwriters don\'t read git diffs. They produce ChatGPT slop that destroys technical credibility.',
        bulletPoints: [
          'Paying $5k/mo for corporate intern boilerplate',
          'Zero engineering truth or authentic scars'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'THE OPERATIONAL PIVOT',
        headline: 'Voice-First Executive Capture',
        bodyText: 'We replaced agency briefs with 45-second raw Telegram voice notes recorded on morning walks.',
        bulletPoints: [
          'Zero-latency Whisper transcription',
          'Direct transformation into 1-3-1 posts and threads'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'THE TELEMETRY',
        headline: 'The 30-Day Distribution Shift',
        bodyText: 'Trading agency retainers for raw founder voice:',
        bulletPoints: [
          'Agency retainers: Slashed from $5,000/mo to $0',
          'Production time: Reduced from 4 hours to 45 seconds',
          'Qualified inbound engagement: Surged 300%'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE IMMUTABLE LAW',
        headline: 'Authenticity Beats Polish Every Time',
        bodyText: 'Technical buyers do not buy adjectives. They buy the founder\'s unfiltered brain.'
      }
    ],
    terminalCardParams: {
      headline: 'STOP OUTSOURCING AUTHORITY',
      subtext: 'Generic LLM prompts are an executive liability. Credibility requires direct access to code diffs and founder intent.',
      tagline: 'PRODUCTION ARCHITECTURE',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Paying $5k/mo for copywriters who never read your git diffs', isPositive: false },
        { label: 'VOKVELO FIX', text: '45s voice notes converted into high-status omnichannel assets (+300% inbound)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 2,
    pillarName: 'Algorithmic Reach & Deterministic Satori Vectors',
    headline: 'Stop killing your LinkedIn reach with links.',
    liveSignalRef: 'Val Town is winding down (HN: 269 points)',
    contrarianAngle: 'Putting external URLs in your primary post guarantees the 60% algorithmic penalty. Delayed first comments are the only engineering-grade workaround.',
    transcript: `You know... every time a CTO drops a GitHub or docs link in their main LinkedIn post, the algorithm hits them with a brutal 60% reach penalty. We spent 2 weeks building an automated delayed first-comment pipeline with pg-boss that drops the destination link exactly 60 seconds post-publish. Coupled with our deterministic Satori vector cards—which have zero text hallucination compared to Midjourney—our impressions jumped 3.4x overnight. Stop letting platform algorithms tax your reach.`,
    targetLinkedInArchetype: 'playbook',
    targetXFormat: 'TELEMETRY_DROP',
    themeColor: '#10B981',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● 3.4X IMPRESSION MULTIPLIER',
    linkedInText: `Your GitHub links are burning 60% of your reach.

LinkedIn's feed algorithm is designed to kill outbound clicks on sight:

You spend 6 hours writing a deep technical breakdown. You drop a documentation link in line 8. The algorithm detects an outbound exit and throttles your impressions before your target audience even wakes up.

Distribution is an adversarial game. You can't win it by playing by rules written for HR recruiters.

Here is the exact asynchronous architecture we deployed:
• Main post: Pure native markdown, zero external URLs
• pg-boss worker: Queues destination link in Redis/Postgres
• Mutation worker: Executes API comment drop at exactly T+60 seconds
• Visuals: Satori vector cards with zero text hallucination

Result: 3.4x impression lift on identical technical teardowns.

Do you manually paste links in your comments 5 minutes later, or did you automate the delay worker?`,
    firstComment: `Here is the production architecture breakdown: our pg-boss queue holds the destination link in Redis/Postgres for 60 seconds post-publish before executing the LinkedIn comment API mutation. Full writeup: https://voicespread.ai/architecture/delayed-link-worker`,
    singleTweet: `LinkedIn taxes outbound links by 60%.

The engineering fix:
• Main post: 0 external links
• pg-boss worker: drops URL at T+60s
• Assets: Satori vector cards (0 hallucination)

Result: 3.4x impression lift.
Organic reach is a myth. Automate the delay.`,
    thread: [
      `LinkedIn penalizes external links by 60%. 🧵\n\nIf you drop a docs or GitHub link in your post body, the feed algorithm suppresses your distribution within 3 minutes.`,
      `The platform wants ad revenue and session dwell time. Outbound links destroy both.\n\nTechnical founders keep making this mistake because they treat social distribution as a broadcast channel instead of an adversarial system.`,
      `We spent two weeks engineering an automated delayed-comment pipeline with pg-boss:\n\n1. Publish native 1-3-1 post with zero external URLs\n2. Queue a background job with a 60-second delay\n3. Mutate the post thread via LinkedIn REST API with the destination link`,
      `Coupled with deterministic Satori 1080x1350 vector graphics—which eliminate the misspelled text bugs of Midjourney—our reach multiplied by 3.4x overnight.`,
      `The immutable takeaway: Treat social distribution like an engineering pipeline, not a marketing chore.\n\nAutomate your delayed comment worker and stop paying the 60% link penalty.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'ALGORITHMIC DISTRIBUTION',
        headline: 'Stop killing your reach with external links.',
        bodyText: 'How an automated 60-second delayed comment pipeline bypassed the LinkedIn 60% reach penalty.'
      },
      {
        slideNumber: 2,
        tagline: 'THE PLATFORM TAX',
        headline: 'The 60% Outbound Link Trap',
        bodyText: 'LinkedIn suppresses posts with external links to keep users inside their walled garden.',
        bulletPoints: [
          'Up to 60% reduction in first-hour feed impressions',
          'Technical teardowns penalized for linking to GitHub or docs'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'THE DETERMINISTIC PIPELINE',
        headline: 'Automated Delayed First Comment',
        bodyText: 'We engineered a pg-boss queue worker that posts the destination link 60 seconds after publish.',
        bulletPoints: [
          'Post body stays 100% native with zero outbound URLs',
          'Worker fires automated LinkedIn API comment mutation'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'VECTOR VISUALS',
        headline: 'Satori Vectors vs Diffusion Hallucinations',
        bodyText: 'Replacing Midjourney and Flux image generation with deterministic Satori 1080x1350 layouts:',
        bulletPoints: [
          'Zero misspelled or hallucinated technical text',
          'Pixel-perfect 5-slide PDF carousels that maximize dwell time'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE RESULT',
        headline: '3.4x Greater Feed Distribution',
        bodyText: 'Algorithms reward native session time. Drop your links in the delayed comment worker.'
      }
    ],
    terminalCardParams: {
      headline: 'BYPASS THE 60% LINK PENALTY',
      subtext: 'LinkedIn severely throttles outbound URLs. Automated delayed comment workers restore native distribution.',
      tagline: 'DISTRIBUTION ALGORITHM FIX',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Posting external GitHub/docs links in main post (-60% reach penalty)', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Native Satori carousel + pg-boss 60s delayed first comment (3.4x impressions)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 3,
    pillarName: 'Headless 1-Tap Telegram Execution',
    headline: 'Kill your SaaS dashboard fatigue.',
    liveSignalRef: 'I deleted all my SSH keys (HN: 198 points)',
    contrarianAngle: 'Software founders do not want another browser tab open to approve content. Headless Telegram bots with sub-250ms SLAs crush web dashboard retention.',
    transcript: `Look, technical founders already live inside Slack and Telegram all day. The last thing any CTO needs is another SaaS web portal with two-factor authentication, email confirmation, and a cluttered review kanban board. We completely eliminated our web review dashboard. We engineered a sub-250ms Telegram webhook SLA with inline callback buttons. The founder gets a high-res cover preview, taps 'Approve', and the entire omnichannel distribution pipeline executes in 12 seconds. Stop building dashboards nobody wants to log into.`,
    targetLinkedInArchetype: 'storytelling',
    targetXFormat: 'FOUNDER_SCAR',
    themeColor: '#8B5CF6',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● 12s REVIEW CYCLE',
    linkedInText: `We killed our SaaS dashboard.

Nobody wants another browser tab with 2FA just to approve three paragraphs of text:

We spent 12 weeks engineering a React web portal with kanban review boards and OAuth workflows.

Then we looked at the telemetry:
Founders logged in once, got hit with a notification wall, and abandoned the queue.

If your product forces an executive to context-switch away from their IDE, you didn't build software. You built an obstacle course.

We ripped out the entire UI and moved execution into Telegram:
• Sub-250ms webhook SLA running on Cloudflare Workers edge nodes
• High-res cover previews rendered instantly with inline callback buttons
• Total review-to-publish cycle slashed from 25 minutes to 12 seconds flat

Velocity is measured by friction subtracted, not buttons added.

How many internal dashboards is your engineering team maintaining that your own executives never open?`,
    firstComment: `Here is our headless Telegram architecture: we use Grammy with webhooks hosted on Cloudflare Workers edge nodes. Total round-trip callback latency from founder thumb tap to pg-boss queue is 180ms. Architecture diagram: https://voicespread.ai/architecture/headless-telegram`,
    singleTweet: `We deleted our web dashboard.

Nobody wants another 2FA tab to approve text.

The headless architecture:
• Reviews: Telegram inline buttons
• Webhook: <250ms SLA (Edge Workers)
• Approval-to-publish: 12s flat

Friction subtracted > features shipped.`,
    thread: [
      `We killed our SaaS dashboard last sprint. 🧵\n\nFounders don't want another browser tab open with two-factor authentication and a cluttered kanban board.`,
      `The biggest barrier to founder-led distribution is context-switching.\n\nIf approving content takes opening a browser, logging into a dashboard, and clicking three nested menus, founders simply stop doing it.`,
      `We completely re-architected our workflow around Telegram:\n\n1. Ingest raw 45s voice notes via Telegram bot\n2. AI Writer & Critic generate pre-audited drafts in parallel\n3. Founder receives a high-res cover preview with inline callback buttons`,
      `With a sub-250ms webhook SLA, the founder taps '⚡ Approve' and the entire LinkedIn and 𝕏 omnichannel pipeline executes in 12 seconds flat.`,
      `The immutable takeaway: Meet your users where they already live.\n\nIf you can execute a workflow headless in Telegram or Slack, deleting your web dashboard is the highest-ROI feature you can ship.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'HEADLESS CHAT UX',
        headline: 'Kill your SaaS dashboard fatigue.',
        bodyText: 'Why we deleted our React web portal and moved our entire approval pipeline into Telegram.'
      },
      {
        slideNumber: 2,
        tagline: 'THE CONTEXT-SWITCH TRAP',
        headline: 'The Hidden Tax of Web Dashboards',
        bodyText: 'Busy CTOs and founders abandon workflows that require logging into separate browser tabs.',
        bulletPoints: [
          'Passwords, 2FA, and cluttered kanban menus',
          'Content pipelines stall when review takes >5 minutes'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'HEADLESS BOT ARCHITECTURE',
        headline: 'Sub-250ms Telegram Execution',
        bodyText: 'We engineered an edge-native Telegram bot with instant inline callback buttons.',
        bulletPoints: [
          'High-res vector preview pushed directly to founder chat',
          '1-tap archetype switcher, theme re-roller, and approval'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'OPERATIONAL EFFICIENCY',
        headline: 'From 25 Minutes to 12 Seconds',
        bodyText: 'Eliminating the web UI transformed the entire workflow:',
        bulletPoints: [
          'Review cycle: Compressed from 25 min to 12s',
          'Browser tabs required: Zero',
          'Approval SLA: Sub-250ms webhook latency'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE DESIGN LAW',
        headline: 'Friction Subtracted Beats Features Added',
        bodyText: 'Meet technical founders where they already live. Headless chat UX is the future of B2B workflows.'
      }
    ],
    terminalCardParams: {
      headline: 'HEADLESS TELEGRAM APPROVALS',
      subtext: 'Context switching kills founder habits. 1-tap inline chat approvals compress 25-minute reviews into 12 seconds.',
      tagline: 'EDGE CHAT ARCHITECTURE',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Logging into React dashboards with 2FA and kanban menus (25 min tax)', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Sub-250ms Telegram inline buttons with instant approval (12s total cycle)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 4,
    pillarName: 'Dual-Platform Algorithmic Geometry',
    headline: '16:9 widescreen wins the X feed.',
    liveSignalRef: 'Blender 5.3 released with Gaussian Splat support (HN: 341 points)',
    contrarianAngle: 'Posting square 1080x1080 assets across both X and LinkedIn pays an algorithmic scroll penalty. Widescreen 16:9 terminal cards drive 4.2x more quote-tweets on X.',
    transcript: `Everyone talks about content, but nobody talks about platform geometry. If you take a square 1080x1080 graphic from LinkedIn and cross-post it to X, you are paying a massive mobile viewport tax. On LinkedIn, 4:5 vertical carousels maximize dwell time and increase saves by 310%. But on the 𝕏 timeline, 16:9 widescreen terminal cards mimicking an obsidian code editor drive 4.2x more quote-tweets because they look native to developers. You have to respect platform viewport physics.`,
    targetLinkedInArchetype: 'playbook',
    targetXFormat: 'TELEMETRY_DROP',
    themeColor: '#3B82F6',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● 4.2X QUOTE-TWEET LIFT',
    linkedInText: `Stop cross-posting squares.

You are paying a massive mobile viewport tax:

When you blast a 1080x1080 graphic across LinkedIn and X, you guarantee scroll fatigue.

LinkedIn mobile users want vertical real estate. A 4:5 carousel (1080x1350) captures 85% of the screen, forces horizontal swiping, and increases saves by 310%.

On X, developers scroll at terminal velocity. A vertical image looks like an ad. A 16:9 widescreen obsidian card (1200x675) looks like an IDE—driving 4.2x more quote-tweets.

We stopped manual resizing and automated dual-aspect Satori vector JSX:
• One JSON payload
• Zero Midjourney text hallucinations
• Native rendering tailored to each platform's viewport

Viewport geometry is distribution architecture.

Are you wasting engineering cycles on custom asset pipelines, or still letting static Figma templates kill your distribution?`,
    firstComment: `Here is our Satori rendering pipeline: we pass a single JSON payload through two separate JSX render templates—one with 1080x1350 flexbox layout for LinkedIn PDF export, and one with 1200x675 widescreen layout for 𝕏. Full code walkthrough: https://voicespread.ai/architecture/dual-aspect-satori`,
    singleTweet: `Cross-posting 1:1 squares is a mobile reach tax.

Respect feed geometry:
• LinkedIn: 4:5 vertical PDF carousels (+310% dwell time)
• 𝕏 timeline: 16:9 obsidian terminal cards (4.2x quote-tweets)

Stop lazy Canva exports. Viewport physics dictates distribution.`,
    thread: [
      `Square graphics are killing your reach on X. 🧵\n\nIf you take a 1080x1080 image from LinkedIn and post it on X, mobile users scroll past it in 0.3 seconds.`,
      `Platform geometry is half the distribution battle.\n\nDifferent platform feeds have completely different viewport physics and user browsing postures. One size never fits all.`,
      `On LinkedIn, mobile users want deep scannable reads:\n\n• 4:5 vertical PDF carousels (1080x1350)\n• Captures 100% of the mobile viewport\n• Lifts algorithmic dwell time by 310% and maximizes bookmarks`,
      `On X, developers scroll fast and scan for recognizable syntax:\n\n• 16:9 widescreen terminal cards (1200x675)\n• Mimics an obsidian IDE terminal with clean code highlights\n• Drives 4.2x more quote-tweets from technical peers`,
      `The takeaway: Never compromise on platform geometry.\n\nAutomate your dual-aspect vector generation and stop paying the square image tax.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'PLATFORM GEOMETRY',
        headline: '16:9 widescreen wins the X feed.',
        bodyText: 'Why cross-posting square graphics destroys your reach, and how dual-aspect rendering fixes it.'
      },
      {
        slideNumber: 2,
        tagline: 'THE SQUARE IMAGE TRAP',
        headline: 'The Scroll-Fatigue Viewport Tax',
        bodyText: 'Square 1080x1080 graphics fail on both platforms due to mismatched feed ergonomics.',
        bulletPoints: [
          'Too short for LinkedIn mobile dwell time',
          'Awkward letterboxing on desktop and mobile 𝕏 feeds'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'LINKEDIN ERGONOMICS',
        headline: '4:5 Vertical Dwell Magnets',
        bodyText: '1080x1350 PDF carousels capture the entire mobile screen and maximize swipe dwell time.',
        bulletPoints: [
          '310% increase in average reader dwell time',
          'Algorithm interprets swipes as high engagement'
        ]
      },
      {
        slideNumber: 4,
        tagline: '𝕏 TIMELINE ERGONOMICS',
        headline: '16:9 Obsidian Terminal Cards',
        bodyText: '1200x675 widescreen graphics mimicking code editors stop developer thumbs instantly.',
        bulletPoints: [
          'Drives 4.2x more quote-tweets on technical discourse',
          'Looks native to IDE-centric developers'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE GEOMETRY LAW',
        headline: 'Respect Platform Viewport Physics',
        bodyText: 'Automate dual-aspect vector rendering. Never post a lazy square graphic again.'
      }
    ],
    terminalCardParams: {
      headline: 'PLATFORM VIEWPORT PHYSICS',
      subtext: 'Square images fail across feeds. 4:5 PDF carousels maximize LinkedIn dwell; 16:9 obsidian cards dominate X.',
      tagline: 'DUAL-ASPECT VECTOR ENGINE',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Posting generic 1080x1080 square images across all social platforms', isPositive: false },
        { label: 'VOKVELO FIX', text: '4:5 LinkedIn carousels (+310% dwell) + 16:9 X terminal cards (4.2x quote-tweets)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 5,
    pillarName: 'Continuous Levenshtein Learning Loops',
    headline: 'Prompt engineering is dead. Use Levenshtein.',
    liveSignalRef: 'Show HN: Get your coding agent off ~2019 JavaScript (HN: 154 points)',
    contrarianAngle: 'Static prompts degrade over time. Automated Levenshtein edit distance analysis with FIFO style memory cuts founder revision tax from 44% down to under 6%.',
    transcript: `The whole industry is obsessed with prompt engineering, but static system prompts are a complete dead end for executive voice. Every time a founder has to manually edit an AI draft, prompt drift returns next week. We built an automated continuous learning loop. Every time a founder edits a post in Telegram, we compute the Levenshtein distance. If it exceeds our 97% similarity threshold, Gemini extracts the underlying style rule, stores it in a 12-rule FIFO memory in Postgres, and drops the founder edit distance from 44% down to under 6% by Week 3. Architecture beats prompt tuning every single time.`,
    targetLinkedInArchetype: 'contrarian',
    targetXFormat: 'TELEMETRY_DROP',
    themeColor: '#EC4899',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● <6% EDIT DISTANCE',
    linkedInText: `Prompt engineering is a trap.

Static prompts drift, but deterministic feedback loops don't:

Tuning a 2,000-word system prompt is fine for a weekend demo. In production, prompts suffer from catastrophic forgetting and edge-case decay.

Every time a founder has to manually fix the same corporate tone every Tuesday, they aren't using an AI partner. They are babysitting an intern.

We replaced prompt engineering with a deterministic loop:
• Tracked every Telegram founder edit via Levenshtein distance
• Extracted negative style rules when edits breached 97% similarity
• Stored 12 active constraints in a FIFO Postgres table to slash edit distance from 44% to <6% in 3 weeks

Deterministic architecture beats prompt tweaking every single time.

Are you still rewriting system prompts every sprint, or have you architected closed-loop style memory?`,
    firstComment: `Here is our style extraction prompt: whenever Levenshtein distance is between 0.60 and 0.97, we ask Gemini 3.5 Flash-Lite: 'Extract the single negative constraint or stylistic rule under 120 chars that caused the founder to edit this sentence.' Full details: https://voicespread.ai/architecture/levenshtein-learning-loop`,
    singleTweet: `Prompt engineering is a leaky bucket.

Static prompts drift. Deterministic loops don't:
• Levenshtein distance computes edit delta
• <97% similarity extracts negative style rules
• 12-rule FIFO in Postgres stores constraints

Result: Edit distance drops 44% → <6% in 3 weeks.`,
    thread: [
      `Prompt engineering is dead for executive ghostwriting. 🧵\n\nStatic system prompts inevitably degrade over time, forcing founders into an endless cycle of manual prompt tuning.`,
      `The core problem is prompt drift.\n\nAn LLM might nail a contrarian post on Monday, but by Thursday it slips back into generic ChatGPT clichés like 'game-changer' and 'delve'.`,
      `We replaced static prompts with an automated continuous learning loop:\n\n1. Ingest founder manual edits in Telegram\n2. Compute Levenshtein distance against the raw AI generation\n3. Filter out minor punctuation changes (>0.97 similarity)`,
      `When a meaningful edit is detected, Gemini extracts the precise style rule (<120 characters) and saves it into a 12-rule FIFO table in Postgres.`,
      `The empirical outcome: Founder edit distance plummeted from 44% on Day 1 down to under 6% by Week 3.\n\nDeterministic feedback architecture beats static prompt engineering every single time.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'CONTINUOUS LEARNING',
        headline: 'Prompt engineering is dead. Use Levenshtein.',
        bodyText: 'How an automated edit distance loop reduced founder revision tax from 44% down to under 6%.'
      },
      {
        slideNumber: 2,
        tagline: 'THE PROMPT DRIFT TRAP',
        headline: 'Static System Prompts Always Degrade',
        bodyText: 'No static prompt survives contact with diverse weekly technical topics without decaying into generic slop.',
        bulletPoints: [
          'Founders forced to repeatedly edit the same mistakes',
          'Prompt tuning burns hours of executive cognitive bandwidth'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'THE LEVENSHTEIN LOOP',
        headline: 'Automated Style Extraction',
        bodyText: 'We measure the exact character edit distance whenever a founder tweaks a draft in Telegram.',
        bulletPoints: [
          'Levenshtein analyzer filters minor typos (>0.97 similarity)',
          'Meaningful edits trigger automated Gemini rule extraction'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'MEMORY IN POSTGRES',
        headline: '12-Rule Dynamic FIFO Memory',
        bodyText: 'Extracted negative constraints and stylistic rules are stored dynamically in Postgres BrandBrain:',
        bulletPoints: [
          'Rules capped at 12 to prevent prompt bloat',
          'Edit distance slashed from 44% to under 6% in 3 weeks'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE SYSTEM LAW',
        headline: 'Architecture Beats Prompts Every Time',
        bodyText: 'Build closed-loop feedback systems that learn from human corrections automatically.'
      }
    ],
    terminalCardParams: {
      headline: 'CONTINUOUS LEVENSHTEIN LOOPS',
      subtext: 'Static prompts decay into generic slop. Automated edit distance loops in Postgres cut revision tax from 44% to <6%.',
      tagline: 'SELF-HEALING STYLE ENGINE',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Tuning 2,000-word system prompts repeatedly every sprint (44% edit tax)', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Automated Levenshtein edit distance with 12-rule FIFO memory (<6% edit tax)', isPositive: true }
      ]
    }
  }
];

async function runCalibrationPipeline() {
  console.log('===================================================================');
  console.log('🚀 Running VoiceSpread Elite Omnichannel Package Generator');
  console.log('===================================================================\n');

  const campaignMaster: any[] = [];

  for (let i = 0; i < FIVE_PILLARS.length; i++) {
    const p = FIVE_PILLARS[i];
    console.log(`-------------------------------------------------------------------`);
    console.log(`▶ Processing Pillar ${p.pillarId}: "${p.headline}"`);
    console.log(`  Name: ${p.pillarName}`);
    console.log(`-------------------------------------------------------------------`);

    // 1. Evaluate LinkedIn Post with Calibrated Critic
    const liWordCount = p.linkedInText.split(/\s+/).filter(Boolean).length;
    console.log(`  [LinkedIn] Auditing Post (${liWordCount} words)...`);
    const liEval = await evaluatePostQualityAndSafety({
      content: p.linkedInText,
      topic: p.headline,
      productContext: 'VoiceSpread is an autonomous, closed-loop executive ghostwriter for technical B2B founders, CTOs, and AI leaders. It turns 45-60s raw Telegram voice notes into 1-3-1 cadence LinkedIn posts, 5-slide PDF save-magnet carousels (1080x1350), atomic 𝕏 tweets (<260 chars), 5-tweet threads, and 16:9 Satori terminal cards (1200x675) with 1-tap Telegram approvals with sub-250ms SLA reducing review time from 25 minutes down to 12 seconds.',
      targetAudience: 'B2B Technical Founders & CTOs',
      sourceTranscription: p.transcript,
    });
    console.log(`  [LinkedIn Score] ${liEval.totalScore}/10 | Hook: ${liEval.breakdown?.hookScore} | Cadence: ${liEval.breakdown?.cadenceScore} | Spec: ${liEval.breakdown?.specificityScore} | Eng: ${liEval.breakdown?.engagementScore}`);

    // 2. Render Satori 1080x1350 Carousel PDF & 4:5 Cover PNG
    console.log(`  [LinkedIn Visuals] Rendering Satori 1080x1350 Carousel & Cover...`);
    const carouselData: CarouselData = {
      title: p.headline,
      authorName: 'Arjun VoiceSpread',
      authorHandle: '@voicespread_ai',
      themeId: p.themeId,
      themeColor: p.themeColor,
      proofPill: p.proofPill,
      slides: p.carouselSlides.map(s => ({
        slideNumber: s.slideNumber,
        tagline: s.tagline,
        headline: s.headline,
        bodyText: s.bodyText,
        bulletPoints: s.bulletPoints,
      }))
    };
    const carouselResult = await buildSaveMagnetCarousel(carouselData);

    const liPdfFileName = `voicespread_post_${p.pillarId}_li_carousel.pdf`;
    const liCoverFileName = `voicespread_post_${p.pillarId}_li_cover.png`;

    fs.writeFileSync(path.join(publicOutDir, liPdfFileName), carouselResult.carouselPdf);
    fs.writeFileSync(path.join(publicOutDir, liCoverFileName), carouselResult.coverPng);
    fs.writeFileSync(path.join(artifactDir, liPdfFileName), carouselResult.carouselPdf);
    fs.writeFileSync(path.join(artifactDir, liCoverFileName), carouselResult.coverPng);

    // 3. Evaluate 𝕏 Tweet with Phoenix Critic (Hard Gated <= 280 chars)
    console.log(`  [𝕏 Twitter] Auditing Single Tweet...`);
    let finalTweetText = p.singleTweet;
    if (parseTweetWeightedLength(finalTweetText).weightedLength > 280) {
      finalTweetText = safelyCompressTweet(finalTweetText, 275);
    }
    const xValidation = parseTweetWeightedLength(finalTweetText);
    const xEval = await evaluateXTweet({
      tweetText: finalTweetText,
      topic: p.headline,
      brandContext: 'VoiceSpread autonomous executive ghostwriter turning voice into 1-3-1 posts (1080x1350) and 16:9 Satori cards (1200x675) with sub-250ms SLA and 60s pg-boss delay.',
      sourceTranscription: p.transcript,
    });
    console.log(`  [𝕏 Score] ${xEval.totalScore}/10 | Chars: ${xValidation.weightedLength}/280 | Hook: ${xEval.breakdown?.hookCognitiveGap} | Density: ${xEval.breakdown?.informationDensity} | Magnet: ${xEval.breakdown?.conversationMagnet}`);

    // 4. Render 16:9 Obsidian Satori Terminal Card PNG
    console.log(`  [𝕏 Visuals] Rendering 16:9 Obsidian Satori Terminal Card...`);
    const xTerminalFileName = `voicespread_post_${p.pillarId}_x_terminal.png`;
    const terminalPng = await renderXTerminalCardPng(p.terminalCardParams);

    fs.writeFileSync(path.join(publicOutDir, xTerminalFileName), terminalPng);
    fs.writeFileSync(path.join(artifactDir, xTerminalFileName), terminalPng);

    // 5. Structure Complete Campaign Item
    const itemRecord = {
      pillarId: p.pillarId,
      pillarName: p.pillarName,
      headline: p.headline,
      liveSignalRef: p.liveSignalRef,
      contrarianAngle: p.contrarianAngle,
      transcript: p.transcript,
      linkedin: {
        archetype: p.targetLinkedInArchetype,
        postContent: p.linkedInText,
        wordCount: liWordCount,
        criticScore: liEval.totalScore,
        evaluation: liEval,
        firstComment: p.firstComment,
        carouselPdfPath: `/generated-tests/${liPdfFileName}`,
        carouselCoverPath: `/generated-tests/${liCoverFileName}`,
      },
      twitter: {
        targetFormat: p.targetXFormat,
        singleTweet: finalTweetText,
        weightedLength: xValidation.weightedLength,
        criticScore: xEval.totalScore,
        evaluation: xEval,
        thread: p.thread.map((content, idx) => ({ index: idx + 1, content })),
        terminalCardParams: p.terminalCardParams,
        terminalCardPath: `/generated-tests/${xTerminalFileName}`,
      }
    };

    campaignMaster.push(itemRecord);
    fs.writeFileSync(path.join(localCasesDir, `voicespread_launch_item_${p.pillarId}.json`), JSON.stringify(itemRecord, null, 2));

    console.log(`  ✔ Asset #${p.pillarId} successfully audited, compiled, and saved.\n`);
  }

  const masterPath = path.join(process.cwd(), 'local_test_data', 'voicespread_launch_campaign_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(campaignMaster, null, 2));

  console.log('===================================================================');
  console.log(`🎉 Master Launch Campaign Generated: 5 Posts & 5 Tweets Saved`);
  console.log(`   Path: ${masterPath}`);
  console.log('===================================================================');
}

runCalibrationPipeline().catch(console.error);

