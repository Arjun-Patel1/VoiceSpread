import 'dotenv/config';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';
import { evaluateXTweet } from '../lib/agents/x-critic';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

interface TestItem {
  pillarId: number;
  pillarName: string;
  topic: string;
  transcript: string;
  post: string;
  tweet: string;
}

const ITEMS: TestItem[] = [
  {
    pillarId: 1,
    pillarName: 'Anti-Agency & Voice-First Distribution',
    topic: 'Fire your $5,000/mo ghostwriting agency.',
    transcript: `Look... we paid a B2B ghostwriting agency $5,000 a month for two quarters. Everything they drafted sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs. We fired them last month. Now I just dictate 45-second raw voice rants on my morning walk. Inbound founder engagement jumped 300% in 30 days. People don't want polished marketing speak. They want the founder's real, unfiltered brain.`,
    post: `Fire your $5,000/mo ghostwriter.

Here is what happened when we killed our agency retainer for 45-second morning voice notes:

We paid an executive ghostwriting agency five grand a month for two quarters.

Every draft sounded like a corporate intern running generic ChatGPT prompts. Zero real product scars. Zero understanding of our git diffs.

We fired them last month.

Instead, I started dictating 45-second raw voice notes on my morning walks.

• Slashed $5,000 every single month of pure marketing burn
• Replaced polished marketing fluff with raw, unfiltered engineering reality
• Watched inbound technical founder engagement jump 300% in 30 days

People don't want sanitized corporate slogans. They want the founder's real, unfiltered brain.

Are you still paying five grand a month for agency fluff, or documenting raw operational truths in your own voice?

#FounderLedGrowth #ProductLeadership`,
    tweet: `We fired our $5,000/mo ghostwriter.

• Agency Retainer: $5,000/mo → $0
• Voice Capture: 45s raw memos on morning walks
• Founder Inbound Lift: +300% in 30 days

People don't buy corporate marketing slop. They buy the founder's unfiltered brain.`,
  },
  {
    pillarId: 2,
    pillarName: 'Algorithmic Reach & Deterministic Satori Vectors',
    topic: 'Stop killing your LinkedIn reach with links.',
    transcript: `You know... every time a CTO drops a GitHub or docs link in their main LinkedIn post, the algorithm hits them with a brutal 60% reach penalty. We spent 2 weeks building an automated delayed first-comment pipeline with pg-boss that drops the destination link exactly 60 seconds post-publish. Coupled with our deterministic Satori vector cards—which have zero text hallucination compared to Midjourney—our impressions jumped 3.4x overnight. Stop letting platform algorithms tax your reach.`,
    post: `Kill the link in your post body.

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
    tweet: `Links in post bodies kill 60% of reach.

• Reach Penalty: 60% → 0%
• Impressions: 1x → 3.4x overnight
• Link Delivery: Automated 60s delayed comment

Never let platform algorithms tax your code distribution. Deliver the link where it can't be penalized.`,
  },
  {
    pillarId: 3,
    pillarName: 'Headless 1-Tap Telegram Execution',
    topic: 'Kill your SaaS dashboard fatigue.',
    transcript: `Founders don't want another browser tab open every morning—they already live in Telegram and Slack. We completely killed our React analytics dashboard last sprint. We moved the entire draft review and scheduling pipeline into Telegram inline buttons with a sub-250ms webhook SLA. You tap once to switch archetypes, tap once to approve, and review time dropped from 25 minutes to 12 seconds. If your tool feels like chores, founders abandon it.`,
    post: `We deleted our web dashboard last week.

Here is why every B2B founder should do the exact same thing:

Founders do not want another browser tab open every single morning. They already live in Telegram and Slack with their teams.

When your software forces a twenty-minute onboarding call just to review copy, you didn't build a product. You built chores for your customers.

• Killed our React analytics dashboard completely to eliminate web login friction
• Moved the entire draft review and scheduling pipeline into Telegram inline buttons with a sub-250ms webhook SLA
• Slashed executive review time from 25 minutes down to 12 seconds flat

Velocity isn't how many features you ship. It's how much operational friction you subtract.

Would your executive users prefer another browser dashboard or an interactive bot in their existing messaging app?

#ProductUX #DeveloperTools`,
    tweet: `Founders hate dashboards. They live in Telegram.

• UI: React Dashboard → Telegram Inline Buttons
• Review Time: 25 minutes → 12 seconds
• Webhook Latency: <250ms SLA

If your B2B tool feels like chores, founders abandon it.`,
  },
  {
    pillarId: 4,
    pillarName: 'Dual-Platform Algorithmic Geometry',
    topic: '16:9 widescreen wins the X feed.',
    transcript: `If you're still posting square 1080x1080 images across both X and LinkedIn, you're paying a massive scroll-fatigue tax. LinkedIn feeds reward 4:5 vertical carousels for dwell time, increasing reader retention by 310%. But on X, 1200x675 widescreen terminal cards mimic code editors and stop the thumb cold, driving 4.2x more quote-tweets. Platform geometry is half the distribution battle.`,
    post: `Stop posting square graphics on X.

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
    tweet: `Square graphics on X bleed reach.

• LinkedIn (4:5 carousels): +310% dwell time
• X (16:9 terminal cards): 4.2x more quote-tweets
• Rendering: 100% deterministic Satori vectors

Feed geometry dictates distribution before copy ever gets read.`,
  },
  {
    pillarId: 5,
    pillarName: 'Continuous Levenshtein Learning Loops',
    topic: 'Prompt engineering is dead. Use Levenshtein.',
    transcript: `Man, prompt engineering is a total dead end for executive ghostwriting. System prompts drift and degrade over time. We built a continuous Levenshtein distance loop that analyzes every single edit a founder makes in Telegram. If the similarity is under 97%, our Gemini agent extracts an actionable style rule under 120 characters and updates a 12-rule FIFO memory in Postgres. Founder edit distance dropped from 44% on Day 1 to under 6% by Week 3.`,
    post: `Prompt engineering is a dead end.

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
    tweet: `Prompt engineering is a dead end.

• Edit Distance: 44% (Day 1) → <6% (Week 3)
• Rule Trigger: <97% similarity → <120 char rule
• Memory: 12-rule FIFO in Postgres

Never prompt what you can calculate. Deterministic diffs beat prompt tweaks every time.`,
  },
];

async function main() {
  console.log('Evaluating all 5 VoiceSpread Launch Posts & Tweets with Critic Engines...\n');
  for (const item of ITEMS) {
    console.log(`=== Pillar ${item.pillarId}: ${item.pillarName} ===`);
    const liEval = await evaluatePostQualityAndSafety({
      content: item.post,
      topic: item.topic,
      sourceTranscription: item.transcript,
    });
    console.log(`[LinkedIn] Total: ${liEval.totalScore}/10 | Hook: ${liEval.breakdown.hookScore} | Cadence: ${liEval.breakdown.cadenceScore} | Specificity: ${liEval.breakdown.specificityScore} | Engagement: ${liEval.breakdown.engagementScore}`);
    console.log(`           Words: ${item.post.split(/\s+/).filter(Boolean).length}`);
    if (liEval.feedback.length > 0) console.log(`           Feedback:`, liEval.feedback.slice(0, 2));

    const xWeight = parseTweetWeightedLength(item.tweet);
    const xEval = await evaluateXTweet({
      tweetText: item.tweet,
      topic: item.topic,
      sourceTranscription: item.transcript,
    });
    console.log(`[𝕏 Tweet]  Total: ${xEval.totalScore}/10 | Hook: ${xEval.breakdown.hookCognitiveGap} | Density: ${xEval.breakdown.informationDensity} | Magnet: ${xEval.breakdown.conversationMagnet} | Bounds: ${xEval.breakdown.weightedBounds}`);
    console.log(`           Chars: ${xWeight.weightedLength}/280`);
    if (xEval.feedback.length > 0) console.log(`           Feedback:`, xEval.feedback.slice(0, 2));
    console.log('');
  }
}

main().catch(console.error);
