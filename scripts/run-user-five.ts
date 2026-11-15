import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { buildSaveMagnetCarousel } from '../lib/visual-engine';

interface TestCase {
  index: number;
  transcript: string;
  trendHeadline: string;
}

const TEST_CASES: TestCase[] = [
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

async function main() {
  const results = [];
  console.log(`Starting 1-by-1 generation across 5 test cases with safety delays...\n`);

  for (const tc of TEST_CASES) {
    console.log(`>>> Generating Case ${tc.index}: "${tc.trendHeadline}"...`);
    const start = Date.now();
    try {
      const output = await generateThreeArchetypesAndCarousel({
        userId: 'ghostwriter-audit-user',
        transcription: tc.transcript,
        trendHeadline: tc.trendHeadline,
        selectedArchetypes: ['contrarian', 'storytelling', 'playbook', 'case_study', 'purple_cow'],
      });

      console.log(`>>> Case ${tc.index} generated in ${((Date.now() - start) / 1000).toFixed(1)}s.`);
      results.push({
        index: tc.index,
        trendHeadline: tc.trendHeadline,
        transcript: tc.transcript,
        output,
      });
    } catch (e: any) {
      console.error(`Case ${tc.index} failed:`, e.message);
    }

    if (tc.index < TEST_CASES.length) {
      console.log(`Sleeping 5s to avoid rate limiting before next case...\n`);
      await sleep(5000);
    }
  }

  const outPath = path.join(process.cwd(), 'local_test_data', 'user_five_audit_results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\nAll 5 cases completed and saved to ${outPath}`);
}

main();

