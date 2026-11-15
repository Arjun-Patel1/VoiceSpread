import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';

const TEST_CASES = [
  {
    index: 1,
    transcript: "We cut our 14-day free trial down to an instant interactive demo with zero signup wall. Previously, 68% of signups never completed the onboarding wizard to connect their workspace. Now, visitors land directly in a sandbox preloaded with dummy data, click one action button to see the core value in under 20 seconds, and only enter an email when they want to save their work. Conversion from visitor to paid customer jumped from 1.6% to 4.9% in 30 days.",
    trendHeadline: "Reverse Free Trials & Zero-Friction Sandbox Onboarding"
  },
  {
    index: 2,
    transcript: "Every founder talks about outbound SEO and LinkedIn, but our biggest acquisition channel last quarter was building a free, single-purpose CLI error-decoder tool. It took my co-founder a single weekend to build using standard Go. It ranks on GitHub, has zero ad spend, and drives over 1,200 qualified engineering visits a week directly into our paid observability product. Stop burning cash on sponsored posts when high-utility micro-tools convert 5x better.",
    trendHeadline: "Engineering-as-Marketing (Free Micro-Tools vs. Paid Ads)"
  },
  {
    index: 3,
    transcript: "We spent two quarters trying to sell an annual enterprise tier to VP-level buyers and closed exactly zero deals in six months. Last month, we changed our GTM strategy entirely: we unbundled our tool into a single-feature, per-seat Chrome extension priced at $19/user/month that individual IC engineers can expense on their corporate card without procurement approval. We landed 34 separate internal teams across 8 enterprise logos in 40 days.",
    trendHeadline: "Bottom-Up Product-Led Expansion (Circumventing Enterprise Procurement)"
  },
  {
    index: 4,
    transcript: "Our monthly churn was bleeding at 8.7% and threatening our runway. Instead of running exit surveys or adding re-engagement discount popups, I made one simple operational change: every churn request over $100/mo triggers a direct 1-question email from my personal inbox asking what single task we failed to complete for them. 41% of customers replied, 3 recurring workflow bugs were uncovered, and fixing them pushed our net revenue retention to 104%.",
    trendHeadline: "Founder-Led Customer Retention & Diagnostic Exit Audits"
  },
  {
    index: 5,
    transcript: "We just terminated three separate third-party SaaS subscriptions for user feedback, roadmap tracking, and changelogs that were costing us $390 a month combined. We consolidated the entire customer communication loop into a single private Discord server and an internal Postgres table with two database views. Our engineering team gets immediate bug reports in 30 seconds, customers love direct access to the builders, and we stopped paying a bloated SaaS tax.",
    trendHeadline: "SaaS Tool Consolidation & Direct Community-Led Feedback Loops"
  }
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  const targetCaseIndex = process.argv[2] ? parseInt(process.argv[2], 10) : 0;
  const casesToRun = targetCaseIndex > 0 ? TEST_CASES.filter(c => c.index === targetCaseIndex) : TEST_CASES;

  const outDir = path.join(process.cwd(), 'local_test_data', 'cases');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  for (const tc of casesToRun) {
    console.log(`\n========================================`);
    console.log(`Starting Generation for Case ${tc.index}: "${tc.trendHeadline}"...`);
    const t0 = Date.now();
    try {
      const output = await generateThreeArchetypesAndCarousel({
        userId: 'ghostwriter-audit-user',
        transcription: tc.transcript,
        trendHeadline: tc.trendHeadline,
        selectedArchetypes: ['contrarian', 'storytelling', 'playbook', 'case_study', 'purple_cow'],
      });
      const durationSec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`Case ${tc.index} finished in ${durationSec}s`);

      const singleOutPath = path.join(outDir, `case_${tc.index}.json`);
      fs.writeFileSync(singleOutPath, JSON.stringify({
        index: tc.index,
        trendHeadline: tc.trendHeadline,
        transcript: tc.transcript,
        durationSec,
        output,
      }, null, 2), 'utf8');

      console.log(`Saved output to ${singleOutPath}`);
    } catch (err: any) {
      console.error(`Case ${tc.index} ERROR:`, err?.message || err);
    }

    if (casesToRun.length > 1 && tc.index < TEST_CASES.length) {
      console.log('Sleeping 6s before next case...');
      await sleep(6000);
    }
  }
}

run();

