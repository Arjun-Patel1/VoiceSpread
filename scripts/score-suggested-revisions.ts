import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';

async function scoreSuggestedRevisions() {
  const masterPath = path.join(process.cwd(), 'local_test_data', 'voicespread_launch_campaign_master.json');
  const data = JSON.parse(fs.readFileSync(masterPath, 'utf8'));

  console.log('Evaluating Critic Suggested Revisions...\n');

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const rev = item.linkedin.evaluation.suggestedRevision;
    if (!rev) {
      console.log(`Pillar ${item.pillarId}: No suggested revision found.`);
      continue;
    }

    const wordCount = rev.split(/\s+/).filter(Boolean).length;
    console.log(`--- Pillar ${item.pillarId}: "${item.headline}" ---`);
    console.log(`Word Count: ${wordCount}`);

    const res = await evaluatePostQualityAndSafety({
      content: rev,
      topic: item.headline,
      productContext: 'VoiceSpread is an autonomous, closed-loop executive ghostwriter...',
      targetAudience: 'B2B Technical Founders & CTOs',
      sourceTranscription: item.syntheticVoiceTranscript,
    });

    console.log(`Score: ${res.totalScore} / 10 | Hook: ${res.breakdown?.hookScore} | Cadence: ${res.breakdown?.cadenceScore} | Specificity: ${res.breakdown?.specificityScore} | Engagement: ${res.breakdown?.engagementScore}`);
    console.log(`Verdict: ${res.brutalVerdict}`);
    console.log(`Feedback:`, res.feedback);
    console.log('\n');

    // Update master item if score is improved!
    if (res.totalScore >= item.linkedin.evaluation.totalScore) {
      item.linkedin.content = rev;
      item.linkedin.wordCount = wordCount;
      item.linkedin.evaluation = res;
      item.linkedin.wasRefined = true;
    }
  }

  fs.writeFileSync(masterPath, JSON.stringify(data, null, 2));
  console.log('Updated master campaign with elite revisions!');
}

scoreSuggestedRevisions().catch(console.error);

