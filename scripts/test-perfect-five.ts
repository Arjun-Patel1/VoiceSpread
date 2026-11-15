// scripts/test-perfect-five.ts
import 'dotenv/config';
import { evaluateXTweet } from '../lib/agents/x-critic';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

const TWEETS = [
  {
    id: 1,
    title: 'Small Models vs Frontier Cost Trap',
    text: `Burning 40% of seed on o1 to parse JSON is malpractice.\n\nWe split our agent router last week:\n• 85% runs on Groq + Gemini Flash (<400ms)\n• Token bills dropped 82% overnight\n\nFast models for extraction. Big models for reasoning.\nStop paying frontier tax for intern tasks.`,
  },
  {
    id: 2,
    title: 'Death of 10,000 Cold Outbound',
    text: `10k AI cold emails/day is a deliverability suicide pact.\n\nSpam filters cratered open rates below 5%.\nWe swapped sequences for 8 custom 60s audio teardowns/day:\n\n• Booking rate: 0% → 26%\n• Open rates: ~30%\n\nVolume is cheap. Intentional relevance is the only moat left.`,
  },
  {
    id: 3,
    title: 'In-Memory Storage vs Vector DB Sprawl',
    text: `A $300/mo vector database for a 40MB index is pure vanity.\n\nWe stripped out the remote cluster.\nLoaded embeddings into local in-memory SQLite on edge:\n\n• Latency: 200ms → 4ms (95x faster)\n• Monthly bill: $0\n\nDon't buy cluster scale when you have table size.`,
  },
  {
    id: 4,
    title: 'Killing Web Dashboards for Headless Telegram UX',
    text: `Most B2B SaaS dashboards shouldn't exist.\n\nThey are chores disguised as features.\nWe killed our web app and moved approvals into Telegram:\n\n• 1 tap, zero context switch\n• Pilot adoption: 100%\n• Latency: 2s\n\nIf software needs a tutorial, you built overhead.`,
  },
  {
    id: 5,
    title: 'The $49 Paid Onboarding Filter',
    text: `A 14-day free trial is financial suicide in 2026.\n\nFree-tier abusers rack up hundreds in API bills.\nWe killed free trials for a mandatory $49 onboarding audit:\n\n• Signups: -60%\n• Conversion: 78%\n• Day-1 profitable\n\nIf they won't pay $50 to test, they will never pay $500 to keep.`,
  },
];

async function main() {
  for (const t of TWEETS) {
    const val = parseTweetWeightedLength(t.text);
    const ev = await evaluateXTweet({ tweetText: t.text, topic: t.title });
    console.log(`Case ${t.id} [${val.weightedLength}/280 chars] -> Score: ★ ${ev.totalScore}/10`);
    console.log(`  Hook (${ev.breakdown.hookCognitiveGap}): ${ev.roasts.hookRoast}`);
    console.log(`  Density (${ev.breakdown.informationDensity}): ${ev.roasts.densityRoast}`);
    console.log(`  Magnet (${ev.breakdown.conversationMagnet}): ${ev.roasts.replyRoast}`);
    if (ev.feedback.length) console.log(`  Feedback: ${ev.feedback.join(' | ')}`);
  }
}

main().catch(console.error);
