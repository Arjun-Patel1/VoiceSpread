// scripts/run-cases-6-to-10.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateXDraftsFromTranscription, XWriterOutput } from '../lib/agents/x-writer';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

interface RawCase {
  id: number;
  title: string;
  topic: string;
  script: string;
  authorName: string;
  handle: string;
  targetFormat: string;
}

const CASES_6_TO_10: RawCase[] = [
  {
    id: 6,
    title: 'Microservices vs. The "Boring Modular Monolith"',
    topic: 'Tearing down distributed Kubernetes/microservice clusters in early-stage startups in favor of a single modular Postgres monolith.',
    script: `"If you have fewer than twenty engineers, spinning up Kubernetes and twelve microservices isn't engineering—it's organizational self-harm. We spent two weeks migrating our distributed services back into a single modular Next.js and Postgres monolith. Deployment times dropped from eighteen minutes to forty seconds, and our staging sync bugs disappeared overnight. Build the monolith first; earn the right to distribute later."`,
    authorName: 'Arjun Patel',
    handle: '@arjun_voicespread',
    targetFormat: 'CONTRARIAN_KNIFE + TEARDOWN_THREAD',
  },
  {
    id: 7,
    title: 'The "Anti-Pitch-Deck" Seed Round',
    topic: 'Technical founders replacing 20-slide narrative pitch decks with live telemetry links, code repos, and raw Stripe dashboards during fundraising.',
    script: `"Stop wasting forty hours designing a twenty-slide pitch deck full of fake market size projections. Last week, two angels asked for our deck. Instead of sending a PDF, I sent a live read-only dashboard link showing our daily active job queues and thirty-day cohort retention. Both committed within seventy-two hours. Technical investors don't care about polished slides; they care about verifiable software traction."`,
    authorName: 'Arjun Patel',
    handle: '@arjun_voicespread',
    targetFormat: 'FOUNDER_SCAR / BUILD_IN_PUBLIC',
  },
  {
    id: 8,
    title: 'Sync Standups vs. Async 45-Second Voice Teardowns',
    topic: 'Replacing synchronous 30-minute daily Zoom standups with asynchronous 45-second voice updates to protect developer focus time.',
    script: `"The morning Zoom standup is where deep engineering focus goes to die. You break four developers out of their flow state just to recite yesterday's Jira ticket updates. We canceled recurring morning standups last month. Everyone now drops a forty-five-second audio memo in Telegram with their core blocker before starting work. Shipping velocity jumped thirty percent in three weeks. Protect maker mornings at all costs."`,
    authorName: 'Arjun Patel',
    handle: '@arjun_voicespread',
    targetFormat: 'OLD_VS_NEW',
  },
  {
    id: 9,
    title: 'The Breakdown of "Per-Seat" SaaS Pricing',
    topic: 'Autonomous AI workflows reducing user team sizes, forcing a shift from per-seat subscriptions to work-completed or outcome-based tiers.',
    script: `"Per-seat SaaS pricing makes zero sense when your product automates team headcount. If your software lets one person do the work of four people, charging per seat punishes your own revenue as the customer succeeds. We killed our seat-based tiers and switched to an outcome tier anchored on published production assets. Net revenue retention climbed twenty-two percent because pricing finally aligned with real delivered leverage."`,
    authorName: 'Arjun Patel',
    handle: '@arjun_voicespread',
    targetFormat: 'STACK_MARGINS / CONTRARIAN_KNIFE',
  },
  {
    id: 10,
    title: 'Technical Documentation Over Fluffy Marketing Pages',
    topic: 'Technical B2B buyers skipping marketing landing pages entirely to evaluate API docs, schema designs, and architecture teardowns before buying.',
    script: `"Look at a heatmap of how technical buyers evaluate your software. They spend four seconds on your marketing headline, completely ignore your customer logo carousels, and immediately click into your API docs or queue architecture. When we replaced our fluffy hero copy with a clean, interactive systems diagram showing our exact data pipeline, demo requests doubled in fourteen days. Technical buyers don't trust adjectives; they trust architecture."`,
    authorName: 'Arjun Patel',
    handle: '@arjun_voicespread',
    targetFormat: 'REPLY_MAGNET',
  },
];

async function main() {
  console.log('🚀 Running Generation & Phoenix Audit for Test Cases 6 to 10...\n');

  const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
  const localOutDir = path.join(process.cwd(), 'local_test_data', 'cases');
  if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
  if (!fs.existsSync(localOutDir)) fs.mkdirSync(localOutDir, { recursive: true });

  const results: any[] = [];

  for (const c of CASES_6_TO_10) {
    console.log(`===================================================================`);
    console.log(`Processing Case ${c.id}: "${c.title}"`);
    console.log(`Target Format: ${c.targetFormat}`);
    console.log(`===================================================================`);

    const output: XWriterOutput = await generateXDraftsFromTranscription({
      userId: 'test_user_arjun',
      transcription: c.script,
      trendHeadline: c.title,
      brandContext: 'Founder & AI Architect at VoiceSpread',
      authorHandle: c.handle,
      targetFormat: c.targetFormat,
    });

    const singleWeight = parseTweetWeightedLength(output.singleTweet).weightedLength;
    console.log(`\n[Atomic Single Tweet] (${singleWeight}/280 chars)`);
    console.log(output.singleTweet);
    console.log(`\nCritic Score: ★ ${output.singleTweetEvaluation.totalScore} / 10.0`);
    console.log(`Breakdown: Hook=${output.singleTweetEvaluation.breakdown.hookCognitiveGap}, Density=${output.singleTweetEvaluation.breakdown.informationDensity}, Magnet=${output.singleTweetEvaluation.breakdown.conversationMagnet}, Bounds=${output.singleTweetEvaluation.breakdown.weightedBounds}`);
    console.log(`Roasts:`);
    console.log(`  Hook: ${output.singleTweetEvaluation.roasts.hookRoast}`);
    console.log(`  Density: ${output.singleTweetEvaluation.roasts.densityRoast}`);
    console.log(`  Magnet: ${output.singleTweetEvaluation.roasts.replyRoast}`);

    console.log(`\n[5-Tweet Tactical Thread]:`);
    output.thread.forEach((t, i) => {
      console.log(`  [Tweet ${i + 1}/5] (${t.weightedLength}/280 chars): ${t.content}`);
    });

    let cardUrl = '';
    if (output.terminalCardPng) {
      const fileName = `case_x_${c.id}_terminal.png`;
      const pubPath = path.join(publicOutDir, fileName);
      fs.writeFileSync(pubPath, output.terminalCardPng);
      cardUrl = `/generated-tests/${fileName}`;
      console.log(`\n✓ 16:9 Satori Terminal Card saved: ${pubPath}`);
    }

    const caseData = {
      caseId: c.id,
      title: c.title,
      topic: c.topic,
      targetFormat: c.targetFormat,
      singleTweet: output.singleTweet,
      singleTweetWeight: singleWeight,
      criticScore: output.singleTweetEvaluation.totalScore,
      criticBreakdown: output.singleTweetEvaluation.breakdown,
      criticRoasts: output.singleTweetEvaluation.roasts,
      criticFeedback: output.singleTweetEvaluation.feedback,
      thread: output.thread,
      terminalCardUrl: cardUrl,
    };

    fs.writeFileSync(path.join(localOutDir, `case_x_${c.id}.json`), JSON.stringify(caseData, null, 2));
    results.push(caseData);
    console.log(`\n`);
  }

  const masterPath = path.join(process.cwd(), 'local_test_data', 'cases_6_to_10_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(results, null, 2));
  console.log(`🎉 All Cases 6-10 synthesized and saved to ${masterPath}`);
}

main().catch(console.error);

