import { synthesizeDistinctArchetypePost, generateContextualFirstComment } from '../lib/agents/writer';

const SCENARIOS = [
  {
    name: 'Scenario 1: Automation vs Headcount',
    transcript: 'We hit $28k MRR last month with a team of two, and people keep asking how many engineers we hired. Zero. We spent three weeks building an autonomous webhook validation loop using pg-boss and an in-house dead-letter retry script instead of hiring two support reps. Our inbound support tickets dropped from 140/week down to 18, and our infrastructure cost went up by exactly $34/month on AWS. Building boring background automation beats expanding payroll every single time.',
    trend: 'Solo/Lean Founder Capital Efficiency (Automation vs. Headcount Expansion)'
  },
  {
    name: 'Scenario 2: Pricing Friction',
    transcript: 'I used to think charging $29/month was the safest way to bootstrap volume. Last quarter, we killed that tier completely. We introduced a mandatory $350 onboarding fee and set our base subscription to $129/month. Our signups dropped by 64%, but net revenue increased by 2.4x in 45 days. The unexpected part was that churn dropped from 9.8% to 1.4% because the tire-kickers left, and the customers who paid upfront actually logged in and integrated the product.',
    trend: 'Death of Cheap SaaS & Low-Tier Pricing Friction'
  },
  {
    name: 'Scenario 3: Utility vs AI Slop',
    transcript: 'We almost shipped a whole AI copilot feature last week until a 15-minute customer discovery call completely killed the idea. The client told me: "I don\'t need a chat window to summarize data I can already see; I need an automated Slack ping when a webhook fails silently." We scraped the roadmap, threw away 2 weeks of prototype code, and shipped a 1-click Slack integration in 48 hours. Five customers upgraded within 3 days. Stop shipping AI gimmicks when customers just want basic reliability.',
    trend: 'Practical Utility vs. "AI Feature Slop" in B2B Products'
  },
  {
    name: 'Scenario 4: High-Signal Outbound',
    transcript: 'I track my week in 30-minute blocks, and last month I realized I was spending 11 hours every week on outbound prospecting without a single booked call. I cut out all generic 6-email cadences and replaced them with a 3-step manual loop: finding companies hiring on job boards, checking their live API status for broken endpoints, and sending a 20-second loom showing the exact console error. Out of 43 emails sent last month, we booked 14 calls and closed 4 contracts. High-intent friction beats mass automation.',
    trend: 'The Collapse of Mass SDR Automation & Return to High-Signal Outbound'
  },
  {
    name: 'Scenario 5: Postgres Monolith vs Vector DB',
    transcript: 'We migrated our multi-tenant search from an external hosted vector DB back into standard PostgreSQL using pgvector on our primary database. Everyone warned us that performance would tank once we hit 2 million embeddings. In reality, our query latency stayed steady at 38ms, our multi-service sync errors dropped to zero, and we slashed our third-party infrastructure bill by $620/month. You don\'t need a distributed microservice architecture until your monolith is genuinely breaking under load.',
    trend: 'Modern Monoliths & Boring Stacks (Postgres Consolidation)'
  }
];

console.log('====================================================');
console.log('VERIFYING FIXES ACROSS ALL 5 REAL-WORLD SCENARIOS');
console.log('====================================================\n');

for (const s of SCENARIOS) {
  console.log(`\n>>> ${s.name}`);
  const comment = generateContextualFirstComment(s.transcript, s.trend);
  console.log('FIRST COMMENT:\n' + comment.split('\n')[0]);
  
  const playbook = synthesizeDistinctArchetypePost('playbook', '', s.transcript, s.trend);
  const contrarian = synthesizeDistinctArchetypePost('contrarian', '', s.transcript, s.trend);
  const purple = synthesizeDistinctArchetypePost('purple_cow', '', s.transcript, s.trend);

  console.log('\nPLAYBOOK HOOK: ' + playbook.split('\n')[0]);
  console.log('CONTRARIAN HOOK: ' + contrarian.split('\n')[0]);
  console.log('PURPLE COW HOOK: ' + purple.split('\n')[0]);

  // Extract Playbook bullets to check truncation
  const pbLines = playbook.split('\n').filter(l => l.match(/^[1-3]\./));
  console.log('PLAYBOOK BULLETS:');
  pbLines.forEach(l => console.log('  ' + l));

  // Extract closing aphorism
  const aphorismLine = playbook.split('\n').find(l => l.includes('beats') || l.includes('filter') || l.includes('Speed') || l.includes('Stop') || l.includes('Velocity'));
  console.log('APHORISM: ' + aphorismLine);
}

