// scripts/benchmark-ghostwriter-upgrade.ts
import 'dotenv/config';
import { evaluateXTweet } from '../lib/agents/x-critic';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

interface BenchmarkCase {
  id: number;
  title: string;
  topic: string;
  oldTweet: string;
  upgradedTweet: string;
}

const CASES: BenchmarkCase[] = [
  {
    id: 1,
    title: 'The Small Models vs Frontier Cost Trap',
    topic: 'Small specialized models vs heavyweight reasoning models for SaaS workloads',
    oldTweet: `Stop using a sledgehammer to crack a peanut.\n\n85% of extraction now runs on Groq+Gemini Flash <400ms, cutting token spend 82%.\nWe retired heavyweight reasoning models, saving 40% of seed‑round burn.\n\nYour stack still paying for brute‑force LLMs? 🤔`,
    upgradedTweet: `Burning 40% of seed on o1 to parse JSON is malpractice.\n\nWe split our agent router last week:\n• 85% runs on Groq + Gemini Flash (<400ms)\n• Token bills dropped 82% overnight\n\nFast models for extraction. Big models for reasoning.\nStop paying frontier tax for intern tasks.`,
  },
  {
    id: 2,
    title: 'The Death of 10,000-Email Cold Outbound',
    topic: 'Inbox spam filters killing mass AI cold email for targeted audio teardowns',
    oldTweet: `Mass AI blasts kill themselves.\n\nSpam filters now block 10k daily blasts → <5% opens. We switched to 8 custom 60‑sec audio teardowns per day.\nTier‑1 bookings rose from 0% to 26% with hyper‑targeted audio.\n\nDo you think volume ever beats relevance at scale?`,
    upgradedTweet: `10k AI cold emails/day is a deliverability suicide pact.\n\nSpam filters cratered open rates below 5%.\nWe swapped sequences for 8 custom 60s audio teardowns/day:\n\n• Booking rate: 0% → 26%\n• Open rates: ~30%\n\nVolume is cheap. Intentional relevance is the only moat left.`,
  },
  {
    id: 3,
    title: 'In-Memory Storage vs Vector DB Sprawl',
    topic: 'Tearing out expensive vector clusters for local in-memory SQLite',
    oldTweet: `Your $300 vector DB is overkill for 40 MB.\n\nWe swapped Pinecone for an in‑memory SQLite table.\nLatency fell from 200 ms to 4 ms and the monthly bill hit $0.\n\nDo you still justify external vector services for sub‑100 MB workloads?`,
    upgradedTweet: `Paying $300/mo for vector DBs when the index fits in 40MB:\n\nWe stripped out the remote cluster.\nLoaded embeddings into local in-memory SQLite on edge:\n\n• Latency: 200ms → 4ms (95x faster)\n• Monthly bill: $0\n\nDon't buy cluster scale when you have table size.`,
  },
  {
    id: 4,
    title: 'Killing Web Dashboards for Headless Telegram UX',
    topic: 'Headless Telegram interfaces replacing cluttered React dashboards',
    oldTweet: `Founders hate extra tabs—just approve in‑chat.\n\nWe ripped out the React dashboard, added Telegram inline buttons. One tap = approval, no context switch. 0‑click latency, 100% adoption in our pilot.\n\nDo you think every B2B UI belongs in chat? 🤔`,
    upgradedTweet: `Most B2B SaaS dashboards shouldn't exist. They are chores.\n\nWe killed our analytics app and moved approvals into Telegram:\n\n• 1 tap, zero context switch\n• Pilot adoption: 100%\n• Approval latency: 2s\n\nIf your software requires a tutorial to navigate, you built overhead.`,
  },
  {
    id: 5,
    title: 'The $49 Paid Onboarding Churn Filter',
    topic: 'Replacing free trials with paid onboarding audits to eliminate tire-kickers',
    oldTweet: `Free trials are killing AI SaaS profit.\n\nWe scrapped the 14‑day free tier, added a $49 onboarding audit. Signups fell 60% but paid conversion rose to 78% → day‑one profitability.\n\nIf you can’t charge $49 to test, you’ll never charge $500. Thoughts?`,
    upgradedTweet: `A 14-day free trial is financial suicide for an AI startup.\n\nFree-tier abusers rack up hundreds in API bills.\nWe killed free trials for a mandatory $49 onboarding audit:\n\n• Signups: -60%\n• Paid conversion: 78%\n• Day-1 profitable\n\nIf they won't pay $50 to test, they will never pay $500 to keep.`,
  },
];

async function main() {
  console.log('=== BENCHMARKING OLD VS 10/10 UPGRADED GHOSTWRITER TWEETS ===\n');

  for (const c of CASES) {
    const oldWeight = parseTweetWeightedLength(c.oldTweet).weightedLength;
    const newWeight = parseTweetWeightedLength(c.upgradedTweet).weightedLength;

    console.log(`-------------------------------------------------------------------`);
    console.log(`CASE ${c.id}: ${c.title}`);
    console.log(`-------------------------------------------------------------------`);

    console.log(`[Old Draft] (${oldWeight}/280 chars)`);
    const oldEval = await evaluateXTweet({ tweetText: c.oldTweet, topic: c.topic });
    console.log(`  -> Old Critic Score: ★ ${oldEval.totalScore} / 10.0`);
    console.log(`     Breakdown: Hook=${oldEval.breakdown.hookCognitiveGap}, Density=${oldEval.breakdown.informationDensity}, Magnet=${oldEval.breakdown.conversationMagnet}, Bounds=${oldEval.breakdown.weightedBounds}`);

    console.log(`[Upgraded Draft] (${newWeight}/280 chars)`);
    const newEval = await evaluateXTweet({ tweetText: c.upgradedTweet, topic: c.topic });
    console.log(`  -> Upgraded Critic Score: ★ ${newEval.totalScore} / 10.0`);
    console.log(`     Breakdown: Hook=${newEval.breakdown.hookCognitiveGap}, Density=${newEval.breakdown.informationDensity}, Magnet=${newEval.breakdown.conversationMagnet}, Bounds=${newEval.breakdown.weightedBounds}`);
    console.log(`  -> Delta: +${(newEval.totalScore - oldEval.totalScore).toFixed(1)} points\n`);
  }
}

main().catch(console.error);
