import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { buildSaveMagnetCarousel } from '../lib/visual-engine';
import { generateCustomAiImageBuffer } from '../lib/ai-image';

interface PostScenarioInput {
  index: number;
  title: string;
  transcript: string;
  trendHeadline: string;
}

const FIVE_INPUTS: PostScenarioInput[] = [
  {
    index: 1,
    title: "Solo/Lean Founder Capital Efficiency (Automation vs. Headcount Expansion)",
    transcript: `We hit $28k MRR last month with a team of two, and people keep asking how many engineers we hired. Zero. We spent three weeks building an autonomous webhook validation loop using pg-boss and an in-house dead-letter retry script instead of hiring two support reps. Our inbound support tickets dropped from 140/week down to 18, and our infrastructure cost went up by exactly $34/month on AWS. Building boring background automation beats expanding payroll every single time.`,
    trendHeadline: "Solo/Lean Founder Capital Efficiency (Automation vs. Headcount Expansion)"
  },
  {
    index: 2,
    title: "Death of Cheap SaaS & Low-Tier Pricing Friction",
    transcript: `I used to think charging $29/month was the safest way to bootstrap volume. Last quarter, we killed that tier completely. We introduced a mandatory $350 onboarding fee and set our base subscription to $129/month. Our signups dropped by 64%, but net revenue increased by 2.4x in 45 days. The unexpected part was that churn dropped from 9.8% to 1.4% because the tire-kickers left, and the customers who paid upfront actually logged in and integrated the product.`,
    trendHeadline: "Death of Cheap SaaS & Low-Tier Pricing Friction"
  },
  {
    index: 3,
    title: "Practical Utility vs. 'AI Feature Slop' in B2B Products",
    transcript: `We almost shipped a whole AI copilot feature last week until a 15-minute customer discovery call completely killed the idea. The client told me: 'I don't need a chat window to summarize data I can already see; I need an automated Slack ping when a webhook fails silently.' We scraped the roadmap, threw away 2 weeks of prototype code, and shipped a 1-click Slack integration in 48 hours. Five customers upgraded within 3 days. Stop shipping AI gimmicks when customers just want basic reliability.`,
    trendHeadline: "Practical Utility vs. 'AI Feature Slop' in B2B Products"
  },
  {
    index: 4,
    title: "The Collapse of Mass SDR Automation & Return to High-Signal Outbound",
    transcript: `I track my week in 30-minute blocks, and last month I realized I was spending 11 hours every week on outbound prospecting without a single booked call. I cut out all generic 6-email cadences and replaced them with a 3-step manual loop: finding companies hiring on job boards, checking their live API status for broken endpoints, and sending a 20-second loom showing the exact console error. Out of 43 emails sent last month, we booked 14 calls and closed 4 contracts. High-intent friction beats mass automation.`,
    trendHeadline: "The Collapse of Mass SDR Automation & Return to High-Signal Outbound"
  },
  {
    index: 5,
    title: "Modern Monoliths & Boring Stacks (Postgres Consolidation)",
    transcript: `We migrated our multi-tenant search from an external hosted vector DB back into standard PostgreSQL using pgvector on our primary database. Everyone warned us that performance would tank once we hit 2 million embeddings. In reality, our query latency stayed steady at 38ms, our multi-service sync errors dropped to zero, and we slashed our third-party infrastructure bill by $620/month. You don't need a distributed microservice architecture until your monolith is genuinely breaking under load.`,
    trendHeadline: "Modern Monoliths & Boring Stacks (Postgres Consolidation)"
  }
];

const ALL_5_ARCHETYPES = [
  'playbook',
  'contrarian',
  'storytelling',
  'case_study',
  'purple_cow'
];

const OUTPUT_DIR = path.join(process.cwd(), 'local_test_data');
const PUBLIC_MEDIA_DIR = path.join(process.cwd(), 'public', 'generated-tests');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
if (!fs.existsSync(PUBLIC_MEDIA_DIR)) fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true });

async function runFivePostsGeneration() {
  console.log(`\n======================================================`);
  console.log(`Starting Generation for 5 Comprehensive Test Scenarios`);
  console.log(`Generating 5 Archetype Versions + AI Editorial Art + 5-Slide PDF Carousel for each`);
  console.log(`======================================================\n`);

  const results = [];

  for (const item of FIVE_INPUTS) {
    const startTime = Date.now();
    const runId = `gen_${Date.now()}_post${item.index}`;
    console.log(`\n------------------------------------------------------`);
    console.log(`[Post ${item.index}/5] ${item.title}`);
    console.log(`------------------------------------------------------`);

    // 1. Generate All 5 Archetypes + Carousel Data
    const writerResult = await generateThreeArchetypesAndCarousel({
      userId: 'test-user-founder',
      transcription: item.transcript,
      trendHeadline: item.trendHeadline,
      selectedArchetypes: ALL_5_ARCHETYPES,
    });

    console.log(`[Post ${item.index}] Generated ${writerResult.posts?.length || 0} archetype drafts successfully.`);

    // 2. Render Satori 5-Slide PDF Carousel & PNG Slides
    const satoriThemeId = writerResult.carousel.themeId || 'THEME_CLEAN_SAAS_01';
    console.log(`[Post ${item.index}] Rendering Satori Carousel with Theme: ${satoriThemeId}`);

    const { coverPng, carouselPdf, slidePngs } = await buildSaveMagnetCarousel(
      writerResult.carousel
    );

    const pdfFileName = `${runId}_carousel.pdf`;
    const coverFileName = `${runId}_cover.png`;
    fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, pdfFileName), carouselPdf);
    fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, coverFileName), coverPng);

    const slideUrls: string[] = [];
    slidePngs.forEach((buf, sIdx) => {
      const sFileName = `${runId}_slide_${sIdx + 1}.png`;
      fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, sFileName), buf);
      slideUrls.push(`/generated-tests/${sFileName}`);
    });

    // 3. Generate Custom AI Editorial Artwork Buffer
    console.log(`[Post ${item.index}] Generating Custom AI Editorial Artwork...`);
    const aiArtResult = await generateCustomAiImageBuffer(
      item.transcript,
      runId,
      item.trendHeadline
    );
    const aiArtFileName = `${runId}_ai_art.png`;
    fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, aiArtFileName), aiArtResult.buffer);

    const duration = Date.now() - startTime;
    console.log(`[Post ${item.index}] Completed in ${(duration / 1000).toFixed(1)}s`);

    const postEntry = {
      index: item.index,
      runId,
      title: item.title,
      trendHeadline: item.trendHeadline,
      inputTranscript: item.transcript,
      themeId: satoriThemeId,
      carousel: writerResult.carousel,
      firstCommentText: writerResult.firstCommentText,
      posts: writerResult.posts,
      media: {
        coverPngUrl: `/generated-tests/${coverFileName}`,
        carouselPdfUrl: `/generated-tests/${pdfFileName}`,
        slideUrls,
        aiArtUrl: `/generated-tests/${aiArtFileName}`,
        aiPrompt: aiArtResult.prompt
      },
      durationMs: duration
    };

    results.push(postEntry);

    // Persist individually
    fs.writeFileSync(
      path.join(OUTPUT_DIR, `${runId}.json`),
      JSON.stringify(postEntry, null, 2),
      'utf8'
    );
  }

  // Persist master combined file
  const masterPath = path.join(OUTPUT_DIR, 'five_generated_posts_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(results, null, 2), 'utf8');

  console.log(`\n======================================================`);
  console.log(`All 5 Scenarios Completed & Saved to:`);
  console.log(`- Master JSON: ${masterPath}`);
  console.log(`- Visual Assets: ${PUBLIC_MEDIA_DIR}`);
  console.log(`======================================================\n`);
}

runFivePostsGeneration().catch(err => {
  console.error("FATAL ERROR generating 5 posts:", err);
  process.exit(1);
});
