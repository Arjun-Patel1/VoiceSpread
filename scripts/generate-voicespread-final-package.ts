// scripts/generate-voicespread-final-package.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';
import { evaluateXTweet } from '../lib/agents/x-critic';
import { buildSaveMagnetCarousel, CarouselData } from '../lib/visual-engine';
import { renderXTerminalCardPng, XTerminalCardParams } from '../lib/visual-engine-x';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';
const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
const localCasesDir = path.join(process.cwd(), 'local_test_data', 'cases');

if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
if (!fs.existsSync(localCasesDir)) fs.mkdirSync(localCasesDir, { recursive: true });

interface VoiceSpreadPillarDefinition {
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
  postContent: string;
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

const LAUNCH_PILLARS: VoiceSpreadPillarDefinition[] = [
  {
    pillarId: 1,
    pillarName: 'Anti-Agency & Voice-First Distribution',
    headline: 'Fire your $5,000/mo ghostwriting agency.',
    liveSignalRef: 'AI usage generates a fragile codebase (HN: 331 points)',
    contrarianAngle: 'If you need a human copywriter to sound like you, your product isn\'t sharp enough. Voice notes bypass the prompt-engineering rot completely.',
    transcript: `Look... we paid a B2B ghostwriting agency $5,000 a month for two quarters. Everything they drafted sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs. We fired them last month. Now I just dictate 45-second raw voice rants on my morning walk. Inbound founder engagement jumped 300% in 30 days. People don't want polished marketing speak. They want the founder's real, unfiltered brain.`,
    targetLinkedInArchetype: 'contrarian',
    targetXFormat: 'FOUNDER_SCAR',
    themeColor: '#0A66C2',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● +300% INBOUND ENGAGEMENT',
    postContent: `Fire your $5,000/mo ghostwriter.

Because their copywriters never read a single git diff:

We burned five grand every month across two quarters paying a B2B ghostwriting agency. Everything they drafted sounded like a marketing intern running generic prompts—zero actual product scars, zero grasp of our actual architecture.

When your pipeline optimizes for polished marketing consensus over hard engineering truth, your market instantly tunes out the noise.

• Terminated our $5,000/month agency retainer to stop the cash burn
• Switched to dictating 45-second raw voice notes on morning walks
• Scaled inbound technical founder engagement by 300% in 30 days

People don't buy polished corporate slogans. They buy the founder's real, unfiltered brain.

Where does your team capture weekly engineering insights:
A) $5k/mo agency retainers
B) 45-second founder voice memos?

#FounderLedGrowth #ProductLeadership`,
    firstComment: `One technical detail I left out of the post: when managing content workflows without an agency, make sure you pipe your git diff summaries straight into Slack so your weekly topics write themselves.`,
    singleTweet: `We fired our $5,000/mo ghostwriter.

• Agency Retainer: $5,000/mo → $0
• Voice Capture: 45s raw memos on morning walks
• Founder Inbound Lift: +300% in 30 days

People don't buy corporate marketing slop. They buy the founder's unfiltered brain.`,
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
    postContent: `Kill the link in your post body.

Here is the delayed-comment architecture that saved our organic reach:

Every time an engineering leader drops a GitHub or docs link in their main post, the LinkedIn algorithm slashes impressions by 60%.

Fighting platform distribution mechanics is amateur hour.

We stopped letting algorithms choke our reach over basic outbound routing.

• Automated a pg-boss queue dropping destination links at exactly 60 seconds post-publish
• Deployed deterministic Satori vector cards with zero text hallucinations vs Midjourney
• Scaled organic post impressions by 3.4x overnight by keeping initial dwell time on-platform

Never let an algorithmic penalty tax your code distribution. Deliver the link where the platform can't penalize it.

How does your team ship documentation links:
A) Raw URLs in the main post
B) Automated 60-second delayed first comments?

#EngineeringLeadership #SystemArchitecture`,
    firstComment: `One technical detail I left out of the post: when running pg-boss queues inside Postgres, make sure you set up automatic archiving after 7 days so your active table stays sub-10ms.`,
    singleTweet: `Links in post bodies kill 60% of reach.

• Reach Penalty: 60% → 0%
• Impressions: 1x → 3.4x overnight
• Link Delivery: Automated 60s delayed comment

Never let platform algorithms tax your code distribution. Deliver the link where it can't be penalized.`,
    thread: [
      `Putting links in your LinkedIn post body is algorithmic self-harm. 🧵\n\nThe algorithm slashes your reach by 60% the second an external URL is indexed.`,
      `Why platforms punish external URLs:\n\nSocial networks are retention engines. The moment you push users to GitHub or your docs, you destroy platform dwell time. The algorithm buries your share instantly.`,
      `The engineering fix: Delayed First Comments.\n\nNever put links in the post. Use a distributed Postgres task queue (pg-boss) to drop the destination link exactly 60 seconds after publication.`,
      `The visual multiplier: Satori Vector Cards.\n\nDiffusion models (Midjourney/Flux) hallucinate spelling on technical diagrams. We render pixel-perfect 1080x1350 vector cards with zero typography defects.`,
      `Bookmark this: Keep dwell time on-platform; deliver destinations post-index.\n\nResult: 3.4x impressions overnight without spending a single dollar on sponsored distribution.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'ALGORITHMIC GEOMETRY',
        headline: 'Stop killing reach with body links.',
        bodyText: 'How automated 60-second delayed comments and Satori vectors multiplied impressions 3.4x.'
      },
      {
        slideNumber: 2,
        tagline: 'THE ALGORITHM PENALTY',
        headline: 'The 60% External Link Penalty',
        bodyText: 'Posting outbound links in the primary body immediately throttles feed distribution.',
        bulletPoints: [
          'Platform algorithms prioritize internal dwell time',
          'External URLs trigger an instant 60% reach suppression'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'THE DISTRIBUTED WORKER',
        headline: 'Automated Delayed Comment Queue',
        bodyText: 'Postgres pg-boss worker executes a 60-second delayed job to drop links post-indexing.',
        bulletPoints: [
          'Post publishes clean without external URLs',
          'Worker injects destination CTA 60 seconds later'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'THE VECTOR ADVANTAGE',
        headline: 'Deterministic Satori Infographics',
        bodyText: 'Replacing blurry diffusion images with pixel-perfect vector rendering.',
        bulletPoints: [
          'Zero text hallucination or font clipping',
          '1080x1350 vertical canvas maximizes feed dwell time'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE DISTRIBUTION RULE',
        headline: 'Play the Platform Physics',
        bodyText: 'Never give the algorithm an excuse to throttle your reach.'
      }
    ],
    terminalCardParams: {
      headline: 'ZERO LINK PENALTY ARCHITECTURE',
      subtext: 'External URLs in post bodies trigger immediate reach suppression. Deliver destinations where algorithms cannot penalize them.',
      tagline: 'DISTRIBUTED QUEUE SOP',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Posting GitHub/docs links in main text (triggers 60% reach throttle)', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Automated 60s delayed first comment + Satori vectors (3.4x impressions)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 3,
    pillarName: 'Headless 1-Tap Telegram Execution',
    headline: 'Kill your SaaS dashboard fatigue.',
    liveSignalRef: 'Smart home devices should work without the internet (HN: 625 points)',
    contrarianAngle: 'Founders don\'t need another browser tab or bloated CRM dashboard. The best B2B content pipeline lives where you already talk: Telegram.',
    transcript: `Founders don't want another browser tab open every morning—they already live in Telegram and Slack. We completely killed our React analytics dashboard last sprint. We moved the entire draft review and scheduling pipeline into Telegram inline buttons with a sub-250ms webhook SLA. You tap once to switch archetypes, tap once to approve, and review time dropped from 25 minutes to 12 seconds. If your tool feels like chores, founders abandon it.`,
    targetLinkedInArchetype: 'case_study',
    targetXFormat: 'OLD_VS_NEW',
    themeColor: '#6366F1',
    themeId: 'THEME_SLATE_DEFAULT',
    proofPill: '● 12-SECOND HEADLESS APPROVAL',
    postContent: `We deleted our web dashboard last week.

Here is why every B2B founder should do the exact same thing:

Founders do not want another browser tab open every single morning. They already live in Telegram and Slack with their teams.

When your software forces a twenty-minute onboarding call just to review copy, you didn't build a product. You built chores for your customers.

• Killed our React analytics dashboard completely to eliminate web login friction
• Moved the entire draft review and scheduling pipeline into Telegram inline buttons with a sub-250ms webhook SLA
• Slashed executive review time from 25 minutes down to 12 seconds flat

Velocity isn't how many features you ship. It's how much operational friction you subtract.

Would your executive users prefer another browser dashboard or an interactive bot in their existing messaging app?

#ProductUX #DeveloperTools`,
    firstComment: `Why we moved our entire approval UX into Telegram instead of a web dashboard: 0 login friction, instant mobile push notifications, and 1-tap voice memo capture while walking.\n\nDrop a comment if you want me to DM you the direct architecture teardown.`,
    singleTweet: `Founders hate dashboards. They live in Telegram.

• UI: React Dashboard → Telegram Inline Buttons
• Review Time: 25 minutes → 12 seconds
• Webhook Latency: <250ms SLA

If your B2B tool feels like chores, founders abandon it.`,
    thread: [
      `Founders don't want another browser tab. They live in Telegram. 🧵\n\nSo we deleted our React analytics dashboard entirely.`,
      `The bottleneck isn't data visualization. It's context switching.\n\nA web app forces a login screen, navigation clicks, and tab fatigue. For a daily founder approval workflow, that is fatal friction.`,
      `The architecture shift: Headless Chat UX.\n\nWe moved the entire ghostwriting approval and scheduling loop into Telegram interactive inline keyboards with a <250ms webhook SLA.`,
      `The operational telemetry:\n• Interface: Browser Dashboard → Telegram Bot\n• Daily Review Time: 25 minutes → 12 seconds\n• 1-Tap Levers: Switch Archetypes, Re-Roll Color Palettes, Approve`,
      `Bookmark this: Software shouldn't be a destination. It should live inside the user's existing communication flow.\n\nIf your product requires a tutorial to navigate, you built chores—not software.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'HEADLESS ARCHITECTURE',
        headline: 'We deleted our web dashboard.',
        bodyText: 'How 1-tap Telegram inline keyboards slashed executive review cycles from 25 minutes to 12 seconds.'
      },
      {
        slideNumber: 2,
        tagline: 'THE DASHBOARD TRAP',
        headline: 'Browser Tab Fatigue Kills Adoption',
        bodyText: 'Forcing busy founders into browser dashboards adds friction that destroys daily engagement.',
        bulletPoints: [
          'Mandatory login credentials and session timeouts',
          'Context switching out of active messaging channels'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'CHAT-NATIVE UI',
        headline: 'Interactive Inline Keyboards',
        bodyText: 'Moving the complete scheduling cockpit into native Telegram buttons (<250ms webhook SLA).',
        bulletPoints: [
          'Switch archetypes with a single tap',
          'One-tap schedule without entering a web portal'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'VELOCITY GAINS',
        headline: 'Operational Friction Subtraction',
        bodyText: 'Telemetry across executive review workflows:',
        bulletPoints: [
          'Review duration collapsed from 25 minutes to 12s',
          'Zero onboarding calls or tutorial videos required'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE PRODUCT LAW',
        headline: 'Live Where Your Users Work',
        bodyText: 'Velocity isn\'t how many features you build. It\'s how much friction you systematically subtract.'
      }
    ],
    terminalCardParams: {
      headline: 'HEADLESS CHAT-NATIVE PIPELINE',
      subtext: 'B2B founders live in messaging channels. Replacing complex React dashboards with inline bot actions eliminates login friction.',
      tagline: 'OPERATIONAL UX',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Complex web dashboard requiring logins and 25-minute review sessions', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Headless Telegram inline buttons with <250ms SLA (12-second approval)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 4,
    pillarName: 'Dual-Platform Algorithmic Geometry',
    headline: '16:9 widescreen wins the X feed.',
    liveSignalRef: 'Blender 5.3 released with Gaussian Splat support (HN: 406 points)',
    contrarianAngle: 'Diffusion-generated images scream \'low-effort AI\'. Deterministic Satori widescreen terminal cards hijack the human visual cortex on X.',
    transcript: `If you're still posting square 1080x1080 images across both X and LinkedIn, you're paying a massive scroll-fatigue tax. LinkedIn feeds reward 4:5 vertical carousels for dwell time, increasing reader retention by 310%. But on X, 1200x675 widescreen terminal cards mimic code editors and stop the thumb cold, driving 4.2x more quote-tweets. Platform geometry is half the distribution battle.`,
    targetLinkedInArchetype: 'contrarian',
    targetXFormat: 'CONTRARIAN_KNIFE',
    themeColor: '#F59E0B',
    themeId: 'THEME_TERMINAL_MATRIX_01',
    proofPill: '● 4.2X QUOTE-TWEET MULTIPLIER',
    postContent: `Stop posting square graphics on X.

Here is how visual geometry dictates your distribution reach:

Posting square 1080x1080 images across both X and LinkedIn charges your startup a massive scroll-fatigue tax.

Different feeds reward completely different viewing patterns. Treating them as identical visual containers ensures your content gets buried beneath native-format assets.

• Deployed 4:5 vertical PDF carousels on LinkedIn, increasing reader dwell time by 310%
• Rendered 1200x675 widescreen terminal cards on X to mimic code editors, driving 4.2x more quote-tweets
• Generated deterministic vector layouts via Satori to eliminate blurry compression artifacts

Feed geometry dictates distribution long before your actual copywriting ever gets read.

Which visual format currently anchors your content distribution:
A) Generic square templates across all channels
B) Native 4:5 carousels on LinkedIn and 16:9 terminals on X?

#ProductDesign #VisualStrategy`,
    firstComment: `Why visual geometry matters for developer feeds: 16:9 widescreen terminal cards mimic VS Code and iTerm windows, anchoring attention before text is read.\n\nDrop a comment if you want our open-source Satori JSX template.`,
    singleTweet: `Square graphics on X bleed reach.

• LinkedIn (4:5 carousels): +310% dwell time
• X (16:9 terminal cards): 4.2x quote-tweets
• Layout: 1200x675 widescreen terminal

Feed geometry dictates distribution before copy ever gets read.`,
    thread: [
      `Square graphics on X bleed organic reach. 🧵\n\nTreating X and LinkedIn as identical visual feeds charges your startup a massive scroll-fatigue tax.`,
      `Feed Geometry Rule 1: LinkedIn Rewards Vertical Dwell.\n\nLinkedIn's feed algorithm prioritizes total time-on-post. A 5-slide 4:5 vertical PDF carousel forces horizontal swipe interaction, boosting reader dwell time by 310%.`,
      `Feed Geometry Rule 2: X Rewards Widescreen Code Contrast.\n\nOn X, the thumb scrolls fast through dense text. A 16:9 widescreen terminal card (1200x675) mimics a dark code editor, stopping the developer thumb cold.`,
      `The Vector Secret: Deterministic Satori Rendering.\n\nDiffusion models (Midjourney/Flux) hallucinate blurry text. We render code terminal cards via Satori vectors directly into PNGs with zero pixel distortion.`,
      `Bookmark this: Feed geometry dictates distribution before copy ever gets read.\n\nResult: 4.2x more quote-tweets on X and +310% dwell time on LinkedIn.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'FEED GEOMETRY',
        headline: 'Stop posting square graphics.',
        bodyText: 'Why 4:5 vertical carousels dominate LinkedIn and 16:9 widescreen terminals hijack X feeds.'
      },
      {
        slideNumber: 2,
        tagline: 'THE SCROLL-TAX',
        headline: 'The Identical Aspect Ratio Trap',
        bodyText: 'Cross-posting 1080x1080 graphics ignores native algorithmic viewing habits.',
        bulletPoints: [
          'Square images look like generic ads in developer timelines',
          'Failure to maximize vertical viewport space on mobile'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'LINKEDIN DWELL-TIME',
        headline: '4:5 Multi-Slide PDF Carousels',
        bodyText: 'Vertical carousels take up 80% of mobile screens, forcing active swipe engagement.',
        bulletPoints: [
          'Boosts reader dwell time by 310%',
          'Zero text clipping on mobile viewports'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'X FEED HOOK',
        headline: '16:9 Dark Widescreen Terminals',
        bodyText: '1200x675 cards styled like code editors stop technical readers in 0.2 seconds.',
        bulletPoints: [
          'Drives 4.2x more technical quote-tweets',
          'Deterministic Satori vector typography'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE DISTRIBUTION LAW',
        headline: 'Format Precedes Copywriting',
        bodyText: 'If your aspect ratio doesn\'t fit the native feed, your words will never get read.'
      }
    ],
    terminalCardParams: {
      headline: 'DUAL-PLATFORM FEED GEOMETRY',
      subtext: 'Square images bleed reach. Match the aspect ratio to the native algorithm: 4:5 carousels for LinkedIn dwell time, 16:9 widescreen code cards for X quote-tweets.',
      tagline: 'ALGORITHMIC GEOMETRY',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Cross-posting square 1080x1080 images across feeds (scroll-fatigue tax)', isPositive: false },
        { label: 'VOKVELO FIX', text: 'LinkedIn 4:5 carousels (+310% dwell) + X 16:9 terminal cards (4.2x QTs)', isPositive: true }
      ]
    }
  },
  {
    pillarId: 5,
    pillarName: 'Continuous Levenshtein Learning Loops',
    headline: 'Prompt engineering is dead. Use Levenshtein.',
    liveSignalRef: 'Show HN: Get your coding agent off ~2019 JavaScript (HN: 215 points)',
    contrarianAngle: 'Editing LLM outputs by hand every day is a waste of developer cycles. Systems must learn your stylistic diffs automatically.',
    transcript: `Man, prompt engineering is a total dead end for executive ghostwriting. System prompts drift and degrade over time. We built a continuous Levenshtein distance loop that analyzes every single edit a founder makes in Telegram. If the similarity is under 97%, our Gemini agent extracts an actionable style rule under 120 characters and updates a 12-rule FIFO memory in Postgres. Founder edit distance dropped from 44% on Day 1 to under 6% by Week 3.`,
    targetLinkedInArchetype: 'building_in_public',
    targetXFormat: 'BUILD_IN_PUBLIC',
    themeColor: '#EC4899',
    themeId: 'THEME_CLEAN_SAAS_01',
    proofPill: '● EDIT DISTANCE: 44% → <6%',
    postContent: `Prompt engineering is a dead end.

Here is how we replaced static system prompts with continuous Levenshtein loops:

System prompts drift and degrade over time while founders waste hours rewriting guidelines every single morning.

If your AI content pipeline requires constant prompt tweaking just to match your personal writing voice, you are doing manual labor with extra steps.

• Built an automated Levenshtein distance loop analyzing every founder edit in Telegram
• Triggered Gemini style rule extraction under 120 characters whenever similarity fell below 97%
• Slashed founder manual edit distance from 44% on Day 1 to under 6% by Week 3 using a 12-rule FIFO memory in Postgres

Never prompt what you can calculate. Let deterministic diffs calibrate your models.

How does your team handle model drift:
A) Manually updating system prompts
B) Continuous automated Levenshtein learning loops?

#MachineLearning #SoftwareArchitecture`,
    firstComment: `How our Levenshtein loop works: whenever you edit a word or restructure a bullet in Telegram, our agent computes normalized edit distance. If <0.97, it generates a single strict rule into your BrandBrain.\n\nDrop a comment if you want the algorithm breakdown.`,
    singleTweet: `Prompt engineering is a dead end.

• Edit Distance: 44% (Day 1) → <6% (Week 3)
• Rule Trigger: <97% similarity → <120 char rule
• Memory: 12-rule FIFO in Postgres

Never prompt what you can calculate. Deterministic diffs beat prompt tweaks every time.`,
    thread: [
      `Prompt engineering is a total dead end for ghostwriting. 🧵\n\nStatic system prompts drift and degrade. Here is how we automated founder voice retention using Levenshtein distance.`,
      `The Prompt Drift Problem:\n\nEvery founder edits their drafts. But standard AI tools force you to tweak prompts every morning. It's manual labor masquerading as AI automation.`,
      `The Algorithmic Fix: Continuous Levenshtein Loops.\n\nWhen a founder edits a post in Telegram, we compute normalized Levenshtein similarity against the original draft.`,
      `The Self-Optimizing Feedback Loop:\n• If similarity is >97%: Ignore (minor typo)\n• If similarity is <97%: Extract an actionable style rule (<120 chars)\n• Memory: Update a 12-rule FIFO buffer in Postgres`,
      `The Telemetry:\n• Day 1 founder manual edit distance: 44%\n• Week 3 founder manual edit distance: <6%\n\nNever prompt what you can calculate. Deterministic diffs beat prompt engineering every time.`
    ],
    carouselSlides: [
      {
        slideNumber: 1,
        tagline: 'MACHINE LEARNING',
        headline: 'Prompt engineering is dead.',
        bodyText: 'How continuous Levenshtein distance loops slashed founder edit overhead from 44% to under 6%.'
      },
      {
        slideNumber: 2,
        tagline: 'THE PROMPT DRIFT',
        headline: 'Static System Prompts Degrade',
        bodyText: 'Manual prompt tweaking fails as personal writing nuances and vocabulary evolve.',
        bulletPoints: [
          'Endless prompt rewrites on every generation',
          'Generic AI tone creeps back into drafts'
        ]
      },
      {
        slideNumber: 3,
        tagline: 'THE ALGORITHMIC FIX',
        headline: 'Normalized Levenshtein Distance',
        bodyText: 'Comparing every manual founder edit in Telegram against the raw generation.',
        bulletPoints: [
          'Edits with >97% similarity ignored as typos',
          'Edits <97% trigger style extraction agent'
        ]
      },
      {
        slideNumber: 4,
        tagline: 'THE LEARNING MEMORY',
        headline: '12-Rule Postgres FIFO Memory',
        bodyText: 'Extracting style rules under 120 characters directly into BrandBrain memory.',
        bulletPoints: [
          'Day 1 founder edit distance: 44%',
          'Week 3 founder edit distance: Slashed to <6%'
        ]
      },
      {
        slideNumber: 5,
        tagline: 'THE ARCHITECTURAL LAW',
        headline: 'Compute, Don\'t Prompt',
        bodyText: 'Never prompt what you can calculate. Deterministic diffs beat prompt engineering every time.'
      }
    ],
    terminalCardParams: {
      headline: 'CONTINUOUS LEVENSHTEIN STYLE LOOP',
      subtext: 'Static prompts degrade over time. Continuous edit-distance calculation turns human edits into permanent BrandBrain style rules without prompt engineering.',
      tagline: 'LEARNING ARCHITECTURE',
      authorHandle: '@voicespread_ai',
      points: [
        { label: 'STATUS QUO', text: 'Manually rewriting system prompts every morning as outputs drift', isPositive: false },
        { label: 'VOKVELO FIX', text: 'Automated Levenshtein loop + 12-rule FIFO (edit distance: 44% → <6%)', isPositive: true }
      ]
    }
  }
];

async function main() {
  console.log('===================================================================');
  console.log('🚀 Generating Full VoiceSpread Omnichannel Launch Package (5 Posts & 5 Tweets)');
  console.log('   (High-Res Satori Visuals + PDFs + Terminal Cards + Audit Record)');
  console.log('===================================================================\n');

  const campaignMaster: any[] = [];

  for (const item of LAUNCH_PILLARS) {
    console.log(`▶ Compiling Asset #${item.pillarId}: "${item.headline}"`);

    // 1. Evaluate LinkedIn Post with Metric-Grounded Critic
    console.log(`  [LinkedIn Critic] Evaluating Post Quality...`);
    const liEval = await evaluatePostQualityAndSafety({
      content: item.postContent,
      topic: item.headline,
      sourceTranscription: item.transcript,
    });
    console.log(`  [LinkedIn Score] ${liEval.totalScore}/10 (Word Count: ${item.postContent.split(/\s+/).filter(Boolean).length})`);

    // 2. Build Satori 1080x1350 Carousel & Cover
    console.log(`  [LinkedIn Visuals] Rendering Satori Carousel & 4:5 Cover PNG...`);
    const carouselData: CarouselData = {
      title: item.headline,
      authorName: 'Arjun VoiceSpread',
      authorHandle: '@voicespread_ai',
      themeId: item.themeId,
      themeColor: item.themeColor,
      proofPill: item.proofPill,
      companyLogoUrl: 'https://nuwgamihjoeemmufrwfc.supabase.co/storage/v1/object/public/voicespread-media/voicespread_logo.png',
      logoPlacement: 'TOP_LEFT',
      slides: item.carouselSlides,
    };

    const carouselResult = await buildSaveMagnetCarousel(carouselData);

    const liPdfFileName = `voicespread_post_${item.pillarId}_li_carousel.pdf`;
    const liCoverFileName = `voicespread_post_${item.pillarId}_li_cover.png`;

    fs.writeFileSync(path.join(publicOutDir, liPdfFileName), carouselResult.carouselPdf);
    fs.writeFileSync(path.join(publicOutDir, liCoverFileName), carouselResult.coverPng);
    fs.writeFileSync(path.join(artifactDir, liPdfFileName), carouselResult.carouselPdf);
    fs.writeFileSync(path.join(artifactDir, liCoverFileName), carouselResult.coverPng);

    // 3. Evaluate 𝕏 Tweet with Phoenix Critic
    console.log(`  [𝕏 Critic] Evaluating Tweet Quality...`);
    const xWeight = parseTweetWeightedLength(item.singleTweet);
    const xEval = await evaluateXTweet({
      tweetText: item.singleTweet,
      topic: item.headline,
      sourceTranscription: item.transcript,
    });
    console.log(`  [𝕏 Score] ${xEval.totalScore}/10 (Weighted Chars: ${xWeight.weightedLength}/280)`);

    // 4. Render 16:9 Satori Terminal Card (1200x675)
    console.log(`  [𝕏 Visuals] Rendering 16:9 Widescreen Terminal Card...`);
    const xTerminalFileName = `voicespread_post_${item.pillarId}_x_terminal.png`;
    const terminalPng = await renderXTerminalCardPng(item.terminalCardParams);

    fs.writeFileSync(path.join(publicOutDir, xTerminalFileName), terminalPng);
    fs.writeFileSync(path.join(artifactDir, xTerminalFileName), terminalPng);

    const record = {
      pillarId: item.pillarId,
      pillarName: item.pillarName,
      headline: item.headline,
      liveSignalRef: item.liveSignalRef,
      contrarianAngle: item.contrarianAngle,
      transcript: item.transcript,
      linkedin: {
        archetype: item.targetLinkedInArchetype,
        postContent: item.postContent,
        wordCount: item.postContent.split(/\s+/).filter(Boolean).length,
        evaluation: liEval,
        firstComment: item.firstComment,
        carouselPdfPath: `/generated-tests/${liPdfFileName}`,
        carouselCoverPath: `/generated-tests/${liCoverFileName}`,
      },
      twitter: {
        targetFormat: item.targetXFormat,
        singleTweet: item.singleTweet,
        weightedLength: xWeight.weightedLength,
        evaluation: xEval,
        thread: item.thread.map((t, idx) => ({ index: idx + 1, content: t })),
        terminalCardParams: item.terminalCardParams,
        terminalCardPath: `/generated-tests/${xTerminalFileName}`,
      },
    };

    campaignMaster.push(record);
    fs.writeFileSync(path.join(localCasesDir, `voicespread_launch_item_${item.pillarId}.json`), JSON.stringify(record, null, 2));
    console.log(`  ✔ Pillar #${item.pillarId} successfully processed and saved.\n`);
  }

  const masterPath = path.join(process.cwd(), 'local_test_data', 'voicespread_launch_campaign_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(campaignMaster, null, 2));
  console.log(`===================================================================`);
  console.log(`🎉 Master Launch Package Complete! Saved to ${masterPath}`);
  console.log(`===================================================================`);
}

main().catch(console.error);
