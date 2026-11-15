import 'dotenv/config';
import fs from 'fs';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';

async function test() {
  const case1 = JSON.parse(fs.readFileSync('local_test_data/cases/case_1.json', 'utf8'));
  const post = case1.output.versionA;
  console.log('Evaluating Case 1 Post...\n');
  const evalResult = await evaluatePostQualityAndSafety({
    content: post,
    topic: case1.trendHeadline,
  });
  console.log('--- CRITIC RESULTS ---');
  console.log('Passed Quality Gate (>8.0):', evalResult.passed);
  console.log('Total Score:', evalResult.totalScore, '/ 10');
  console.log('Breakdown:', evalResult.breakdown);
  console.log('Safety Passed:', evalResult.safetyPassed);
  console.log('Feedback:', evalResult.feedback);
}
test();

