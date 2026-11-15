import fs from 'fs';

const data = JSON.parse(fs.readFileSync('local_test_data/voicespread_launch_campaign_master.json', 'utf8'));
data.forEach((item: any) => {
  console.log(`=== Pillar ${item.pillarId} ===`);
  console.log('LinkedIn Breakdown:', item.linkedin.evaluation.breakdown);
  console.log('LinkedIn Roasts:', {
    hook: item.linkedin.evaluation.hookRoast,
    cadence: item.linkedin.evaluation.cadenceRoast,
    specificity: item.linkedin.evaluation.specificityRoast,
    cta: item.linkedin.evaluation.ctaRoast,
  });
  console.log('𝕏 Breakdown:', item.twitter.evaluation.breakdown);
  console.log('𝕏 Roasts:', item.twitter.evaluation.roasts);
  console.log('\n');
});

