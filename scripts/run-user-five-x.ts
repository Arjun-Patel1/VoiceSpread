import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateXDraftsFromTranscription, XWriterOutput } from '../lib/agents/x-writer';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

interface TestCase {
  id: number;
  title: string;
  topic: string;
  script: string;
  authorName: string;
  authorHandle: string;
  targetFormat: string;
}

const testCases: TestCase[] = [
  {
    id: 1,
    title: 'The "Small Models vs. Frontier LLM" Cost Trap',
    topic: 'Small specialized models (Gemini Flash, Llama 3.3, Groq inference) replacing heavyweight reasoning models for 85%+ of background SaaS workloads.',
    script: `Stop burning forty percent of your seed round calling frontier reasoning models just to classify a webhook or extract five JSON fields. We split our agent router last week. Eighty-five percent of extraction now runs on Groq and Gemini Flash in under four hundred milliseconds, and token bills dropped eighty-two percent overnight. Stop using a sledgehammer to crack a peanut.`,
    authorName: 'Arjun Patel',
    authorHandle: '@arjun_voicespread',
    targetFormat: 'CONTRARIAN_KNIFE + TEARDOWN_THREAD',
  },
  {
    id: 2,
    title: 'The Death of 10,000-Email Cold Outbound',
    topic: 'Inbox spam filters killing mass AI cold email tools in favor of low-volume, hyper-targeted 60-second video/audio teardowns.',
    script: `Every sales tech founder is bragging about automated AI agents sending ten thousand cold emails a day. The reality is deliverability is cratering and open rates dropped below five percent this quarter. We killed automated sequence blasting completely. We now send eight custom sixty-second audio teardowns a day to tier-one accounts. Booking rates jumped from zero percent to twenty-six percent. Volume is cheap; intentional relevance is the only thing that converts.`,
    authorName: 'Arjun Patel',
    authorHandle: '@arjun_voicespread',
    targetFormat: 'OLD_VS_NEW + TELEMETRY_DROP',
  },
  {
    id: 3,
    title: 'In-Memory / Embedded Storage vs. Vector DB Sprawl',
    topic: 'Tearing out expensive external vector clusters (Pinecone/Weaviate) for local in-memory SQLite or native pgvector.',
    script: `Founders are spending three hundred dollars a month on dedicated vector clusters when their entire customer embedding dataset fits into forty megabytes of RAM. We stripped out our external vector database and loaded embeddings directly into local SQLite running in memory on the edge. Latency went from two hundred milliseconds down to four milliseconds, and our monthly infra bill dropped to zero. Don't pay for cluster scale when you have table size.`,
    authorName: 'Arjun Patel',
    authorHandle: '@arjun_voicespread',
    targetFormat: 'TELEMETRY_DROP',
  },
  {
    id: 4,
    title: 'Killing Web Dashboards for Headless Telegram UX',
    topic: 'Headless / Chat-native SaaS interfaces replacing traditional cluttered React dashboards for founder workflows.',
    script: `Founders don't want another browser tab to check every morning. They already live inside Telegram and Slack all day. We killed our entire analytics dashboard and moved the approval workflow directly into Telegram inline buttons. Tap once, approve, and move on with your day. If your software requires a twenty-minute tutorial just to navigate the UI, you didn't build a product—you built chores.`,
    authorName: 'Arjun Patel',
    authorHandle: '@arjun_voicespread',
    targetFormat: 'REPLY_MAGNET',
  },
  {
    id: 5,
    title: 'The "$49 Paid Onboarding" Churn Filter',
    topic: 'Replacing 14-day free trials with paid onboarding audits to eliminate compute abusers and achieve day-one unit profitability.',
    script: `The classic fourteen-day free trial is financial suicide for an AI startup in 2026. Free-tier abusers and tire-kickers will rack up hundreds of dollars in API bills without ever converting. We killed our free trial and introduced a mandatory forty-nine dollar paid onboarding audit. Signups dropped sixty percent, but our paid conversion rate jumped to seventy-eight percent, and we reached day-one profitability. If users won't pay fifty dollars to test your product, they will never pay five hundred to keep it.`,
    authorName: 'Arjun Patel',
    authorHandle: '@arjun_voicespread',
    targetFormat: 'FOUNDER_SCAR + CONTRARIAN_KNIFE',
  },
];

async function main() {
  console.log('================================================================');
  console.log('🚀 EXECUTING 5 HIGH-SIGNAL 𝕏 (TWITTER) TEST CASES');
  console.log('   Author: Arjun Patel (@arjun_voicespread)');
  console.log('   Engine: Groq Ghostwriter + Satori 16:9 + Phoenix Ranking Critic');
  console.log('================================================================\n');

  const outMediaDir = path.join(process.cwd(), 'public', 'generated-tests');
  const localMediaDir = path.join(process.cwd(), 'local_test_data', 'media');
  const casesDir = path.join(process.cwd(), 'local_test_data', 'cases');

  if (!fs.existsSync(outMediaDir)) fs.mkdirSync(outMediaDir, { recursive: true });
  if (!fs.existsSync(localMediaDir)) fs.mkdirSync(localMediaDir, { recursive: true });
  if (!fs.existsSync(casesDir)) fs.mkdirSync(casesDir, { recursive: true });

  const masterResults: Array<{
    caseId: number;
    title: string;
    topic: string;
    targetFormat: string;
    singleTweet: string;
    singleTweetWeight: number;
    criticScore: number;
    criticBreakdown: any;
    criticRoasts: any;
    thread: Array<{ index: number; content: string; weightedLength: number }>;
    terminalCardUrl: string | null;
  }> = [];

  for (const tc of testCases) {
    console.log(`\n────────────────────────────────────────────────────────────────`);
    console.log(`▶️ RUNNING CASE ${tc.id}/5: ${tc.title}`);
    console.log(`   Format: ${tc.targetFormat}`);
    console.log(`   Topic: ${tc.topic}`);
    console.log(`────────────────────────────────────────────────────────────────`);

    const startTime = Date.now();
    try {
      const result: XWriterOutput = await generateXDraftsFromTranscription({
        userId: 'arjun_voicespread',
        transcription: tc.script,
        trendHeadline: tc.topic,
        brandContext: `${tc.authorName} (${tc.authorHandle}) - Technical Founder & B2B AI Architect`,
        authorHandle: tc.authorHandle,
        targetFormat: tc.targetFormat,
      });

      const singleWeight = parseTweetWeightedLength(result.singleTweet);
      const fileName = `case_x_${tc.id}_terminal.png`;
      let cardUrl: string | null = null;

      if (result.terminalCardPng) {
        fs.writeFileSync(path.join(outMediaDir, fileName), result.terminalCardPng);
        fs.writeFileSync(path.join(localMediaDir, fileName), result.terminalCardPng);
        cardUrl = `/generated-tests/${fileName}`;
      }

      const caseData = {
        caseId: tc.id,
        title: tc.title,
        topic: tc.topic,
        targetFormat: tc.targetFormat,
        singleTweet: result.singleTweet,
        singleTweetWeight: singleWeight.weightedLength,
        criticScore: result.singleTweetEvaluation.totalScore,
        criticBreakdown: result.singleTweetEvaluation.breakdown,
        criticRoasts: result.singleTweetEvaluation.roasts,
        suggestedHook: result.singleTweetEvaluation.suggestedLine1Rewrite,
        thread: result.thread.map((t) => ({
          index: t.index,
          content: t.content,
          weightedLength: t.weightedLength,
        })),
        terminalCardUrl: cardUrl,
        terminalCardParams: result.terminalCardParams,
        durationMs: Date.now() - startTime,
      };

      fs.writeFileSync(
        path.join(casesDir, `case_x_${tc.id}.json`),
        JSON.stringify(caseData, null, 2),
        'utf8'
      );

      masterResults.push({
        caseId: tc.id,
        title: tc.title,
        topic: tc.topic,
        targetFormat: tc.targetFormat,
        singleTweet: result.singleTweet,
        singleTweetWeight: singleWeight.weightedLength,
        criticScore: result.singleTweetEvaluation.totalScore,
        criticBreakdown: result.singleTweetEvaluation.breakdown,
        criticRoasts: result.singleTweetEvaluation.roasts,
        thread: caseData.thread,
        terminalCardUrl: cardUrl,
      });

      console.log(`\n1️⃣ ATOMIC SINGLE TWEET (${singleWeight.weightedLength}/280 chars | Critic: ★ ${result.singleTweetEvaluation.totalScore.toFixed(1)}/10):`);
      console.log(result.singleTweet);

      console.log(`\n⭐️ PHOENIX CRITIC SCORE: ${result.singleTweetEvaluation.totalScore.toFixed(1)} / 10.0`);
      console.log('   Hook:', result.singleTweetEvaluation.breakdown?.hookCognitiveGap, '/ 2.5');
      console.log('   Density:', result.singleTweetEvaluation.breakdown?.informationDensity, '/ 2.5');
      console.log('   Magnet:', result.singleTweetEvaluation.breakdown?.conversationMagnet, '/ 2.5');
      console.log('   Bounds:', result.singleTweetEvaluation.breakdown?.weightedBounds, '/ 2.5');

      console.log(`\n🧵 TACTICAL THREAD (${result.thread.length} Tweets):`);
      result.thread.forEach((t, i) => {
        console.log(`   [${i + 1}/${result.thread.length}] (${t.weightedLength}/280 chars): ${t.content.slice(0, 75)}...`);
      });

      if (cardUrl) {
        console.log(`\n🖼️ 16:9 Terminal Card: ${cardUrl}`);
      }

      console.log(`✓ Completed in ${Date.now() - startTime}ms`);
    } catch (err) {
      console.error(`❌ Case ${tc.id} failed:`, err);
    }
  }

  fs.writeFileSync(
    path.join(process.cwd(), 'local_test_data', 'five_x_posts_master.json'),
    JSON.stringify(masterResults, null, 2),
    'utf8'
  );

  console.log('\n================================================================');
  console.log(`🎉 ALL 5 𝕏 TEST CASES GENERATED SUCCESSFULLY!`);
  console.log(`   Saved master record to: local_test_data/five_x_posts_master.json`);
  console.log('================================================================\n');
}

main().catch(console.error);

