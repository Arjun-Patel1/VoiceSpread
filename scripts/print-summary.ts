import fs from 'fs';

const data = JSON.parse(fs.readFileSync('local_test_data/voicespread_launch_campaign_master.json', 'utf8'));
data.forEach((item: any) => {
  console.log('===================================================================');
  console.log(`PILLAR ${item.pillarId}: ${item.pillarName}`);
  console.log(`HEADLINE: ${item.headline}`);
  console.log(`HN SIGNAL: ${item.liveSignalRef}`);
  console.log('-------------------------------------------------------------------');
  console.log(`[LINKEDIN] Score: ${item.linkedin.evaluation.totalScore}/10 | Words: ${item.linkedin.wordCount}`);
  console.log(item.linkedin.content);
  console.log(`\nFIRST COMMENT LEAD MAGNET:\n${item.linkedin.firstComment}`);
  console.log('-------------------------------------------------------------------');
  console.log(`[𝕏 TWEET] Score: ${item.twitter.evaluation.totalScore}/10 | Chars: ${item.twitter.weightedLength}/280`);
  console.log(item.twitter.singleTweet);
  console.log('===================================================================\n');
});

