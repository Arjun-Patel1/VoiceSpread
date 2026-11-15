import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateXDraftsFromTranscription } from '../lib/agents/x-writer';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

async function run() {
  const sampleInput = process.argv[2] || `We spent 3 weeks optimizing our production RAG pipeline. Everyone starts with naive vector embeddings using cosine similarity, but once you hit 50,000 documents, retrieval accuracy falls off a cliff. 
We switched to a hybrid search setup: dense embeddings plus BM25 sparse lexical search merged with Reciprocal Rank Fusion, followed by a Cohere cross-encoder reranker on the top 25 chunks.
Result: Retrieval recall jumped from 61% to 94%, and hallucinations dropped by 78%. The tradeoff is 42ms added p99 latency, but for enterprise customers, accuracy trumps 40 milliseconds every single day.`;

  console.log('================================================================');
  console.log('🧪 TESTING VOKVELO 𝕏 (TWITTER) PIPELINE GENERATION');
  console.log('================================================================');
  console.log('\n📥 Raw Input:\n', sampleInput.trim(), '\n');

  console.log('⚙️ Synthesizing Atomic Tweet, Thread, Critic Evaluation & 16:9 Card...\n');
  const result = await generateXDraftsFromTranscription({
    userId: 'test_user_id',
    transcription: sampleInput,
    trendHeadline: 'Production RAG Architecture & Reciprocal Rank Fusion',
    brandContext: 'Staff AI Engineer & Infrastructure Founder',
    authorHandle: '@founder',
  });

  const singleWeight = parseTweetWeightedLength(result.singleTweet);

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('1️⃣ ATOMIC SINGLE TWEET (< 280 Weighted Chars)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(result.singleTweet);
  console.log(`\n📊 Weighted Length: ${singleWeight.weightedLength}/280 chars | Valid: ${singleWeight.isValid}`);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('⭐️ PHOENIX CRITIC EVALUATION (Score Gate >= 8.5/10)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Score: ${result.singleTweetEvaluation.totalScore.toFixed(1)} / 10.0 | Passed: ${result.singleTweetEvaluation.passed}`);
  console.log('Breakdown:', result.singleTweetEvaluation.breakdown);
  console.log('Critic Feedback / Roasts:', result.singleTweetEvaluation.roasts);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🧵 TACTICAL THREAD (${result.thread.length} Tweets)`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  result.thread.forEach((node, i) => {
    console.log(`\n[Tweet ${i + 1}/${result.thread.length}] (${node.weightedLength}/280 chars):`);
    console.log(node.content);
  });

  if (result.terminalCardPng) {
    const outDir = path.join(process.cwd(), 'public', 'generated-tests');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const cardPath = path.join(outDir, `test_x_terminal_${Date.now()}.png`);
    fs.writeFileSync(cardPath, result.terminalCardPng);
    console.log(`\n🖼️ 16:9 Satori Terminal Card Rendered: ${cardPath} (${result.terminalCardPng.length} bytes)`);
  }

  console.log('\n================================================================');
  console.log('✅ TEST COMPLETE');
  console.log('================================================================');
}

run().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});

