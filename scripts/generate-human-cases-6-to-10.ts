// scripts/generate-human-cases-6-to-10.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateXDraftsFromTranscription, XWriterOutput } from '../lib/agents/x-writer';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { autoAuditAndRefineDraft } from '../lib/agents/critic';
import { buildSaveMagnetCarousel, CarouselData } from '../lib/visual-engine';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

interface HumanCaseInput {
  id: number;
  title: string;
  topic: string;
  rawVoiceScript: string;
  authorName: string;
  handle: string;
  targetXFormat: string;
  targetLinkedInArchetype: string;
  brandContext: string;
  themeColor: string;
}

const HUMAN_TEST_CASES_6_TO_10: HumanCaseInput[] = [
  {
    id: 6,
    title: 'The "Anti-Agency" Founder-Led Growth Shift',
    topic: 'Firing expensive $5,000/month LinkedIn and X ghostwriting agencies that produce generic corporate fluff in favor of raw, authentic founder-led distribution.',
    rawVoiceScript: `So, uh, we paid a B2B ghostwriting agency five grand a month for, like, aa, two quarters. And honestly? Everything they drafted sounded like a corporate intern wrote it on ChatGPT, you know? Like, zero soul, zero actual product scars. We fired them last month. Now I just, umm, dictate thirty-second voice rants on my morning walk. Engagement went up, what, three hundred percent? People don't want—they don't want polished marketing speak. They just want the founder's real, unfiltered brain.`,
    authorName: 'Liam Chen',
    handle: '@liam_builds',
    targetXFormat: 'FOUNDER_SCAR',
    targetLinkedInArchetype: 'storytelling',
    brandContext: 'Bootstrapped SaaS Founder & Authentic Distribution Advocate.',
    themeColor: '#F97316',
  },
  {
    id: 7,
    title: 'Tearing Down Distributed Microservices for a Monolith',
    topic: 'Early-stage startups killing complex Kubernetes, message broker, and microservice clusters to return to a simple, modular monolith on Postgres.',
    rawVoiceScript: `Umm, look... if you have four engineers and, like, aa, twelve microservices running on Kubernetes, you didn't build an architecture—you built, uh, self-harm. We spent three weeks tearing out our entire distributed queue and Redis setup. Put everything back into, you know, a single Postgres monolith using pg-boss. Deploy times dropped from, what, twenty minutes to forty-five seconds. Stop—stop optimizing for Netflix scale before you even hit ten k MRR, seriously.`,
    authorName: 'Priya Sharma',
    handle: '@priya_infra',
    targetXFormat: 'CONTRARIAN_KNIFE',
    targetLinkedInArchetype: 'contrarian',
    brandContext: 'Principal Infrastructure Engineer & Distributed Systems Minimalist.',
    themeColor: '#3B82F6',
  },
  {
    id: 8,
    title: 'Loom/Telemetry Pitching vs. The 20-Slide Canva Deck',
    topic: 'Seed and angel investors ignoring traditional 20-page pitch decks in favor of live telemetry links, code repos, and raw Stripe dashboards.',
    rawVoiceScript: `Two angel investors asked for our deck on, uh, Thursday. And instead of spending our weekend making, aa, twenty pretty slides in Canva with fake market projections... I just recorded a sixty-second Loom of our live Supabase DB and, you know, our Stripe dashboard. Both of them wired checks in forty-eight hours. Technical investors, umm, they just don't care about storytelling slides anymore. A working product link beats a pitch deck every single time.`,
    authorName: 'Alex Rivera',
    handle: '@rivera_tech',
    targetXFormat: 'BUILD_IN_PUBLIC',
    targetLinkedInArchetype: 'building_in_public',
    brandContext: 'Technical Founder & Full-Stack Product Builder.',
    themeColor: '#10B981',
  },
  {
    id: 9,
    title: 'Usage-Based Leverage vs. Per-Seat SaaS Traps',
    topic: 'How autonomous AI agents break per-seat SaaS monetization by making customer teams smaller, forcing a switch to work-completed/outcome pricing.',
    rawVoiceScript: `Per-seat pricing is... aa, it's totally broken for AI tools. Like, think about it: if your software lets one person do the work of, uh, five marketers, charging per user literally punishes your own revenue when your customer wins, right? We switched from seat pricing to, umm, outcome tiers based on published assets. Our net retention jumped, what, twenty-two percent in two months? You have to align pricing with—with the leverage you create, not headcount.`,
    authorName: 'Zainab Al-Mansoor',
    handle: '@zainab_saas',
    targetXFormat: 'STACK_MARGINS',
    targetLinkedInArchetype: 'case_study',
    brandContext: 'B2B SaaS Monetization & Pricing Strategist.',
    themeColor: '#8B5CF6',
  },
  {
    id: 10,
    title: 'Technical Documentation as the Real Sales Page',
    topic: 'Technical buyers skipping fluffy marketing headlines and testimonials to buy directly based on API docs, database schemas, and system architecture.',
    rawVoiceScript: `We looked at our website heatmaps last week and... umm, it was pretty wild. Technical founders spent, like, aa, three seconds on our hero copy, skipped all the testimonial logos, and clicked straight into our architecture docs. So we just, you know, put our exact webhook diagrams and DB schema right on the homepage. Demo bookings literally, uh, doubled in ten days. Technical buyers don't trust adjectives, man. They just—they just trust architecture.`,
    authorName: 'Mateo Morales',
    handle: '@mateo_codes',
    targetXFormat: 'REPLY_MAGNET',
    targetLinkedInArchetype: 'playbook',
    brandContext: 'Staff Developer Advocate & Open-Source Maintainer.',
    themeColor: '#06B6D4',
  },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  console.log('===================================================================');
  console.log('🚀 Executing Omnichannel Dual-Platform Human Voice Test Pipeline (Cases 6-10)');
  console.log('   (5 Test Cases | 𝕏 + LinkedIn + Satori Images | Rate-Limit Protected)');
  console.log('===================================================================\n');

  const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
  const localCasesDir = path.join(process.cwd(), 'local_test_data', 'cases');
  const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';

  if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
  if (!fs.existsSync(localCasesDir)) fs.mkdirSync(localCasesDir, { recursive: true });

  const allCaseOutputs: any[] = [];

  for (let i = 0; i < HUMAN_TEST_CASES_6_TO_10.length; i++) {
    const c = HUMAN_TEST_CASES_6_TO_10[i];
    console.log(`\n-------------------------------------------------------------------`);
    console.log(`[${i + 1}/5] Processing Case ${c.id}: "${c.title}"`);
    console.log(`👤 Author: ${c.authorName} (${c.handle})`);
    console.log(`🎯 𝕏 Target: ${c.targetXFormat} | 💼 LinkedIn Target: ${c.targetLinkedInArchetype}`);
    console.log(`-------------------------------------------------------------------`);

    // 1. GENERATE 𝕏 PACKAGE (Single Tweet, Thread, Terminal Card, Phoenix Critic)
    console.log(`\n[𝕏 Pipeline] Calling X Writer Agent for ${c.handle}...`);
    let xOutput: XWriterOutput;
    try {
      xOutput = await generateXDraftsFromTranscription({
        userId: `human_user_${c.id}`,
        transcription: c.rawVoiceScript,
        trendHeadline: c.title,
        brandContext: c.brandContext,
        authorHandle: c.handle,
        targetFormat: c.targetXFormat,
      });
    } catch (err: any) {
      console.error(`[𝕏 Pipeline Error] Failed on case ${c.id}:`, err?.message || err);
      throw err;
    }

    const singleTweetWeight = parseTweetWeightedLength(xOutput.singleTweet).weightedLength;
    console.log(`✓ 𝕏 Single Tweet Generated (${singleTweetWeight}/280 weighted chars):`);
    console.log(`  "${xOutput.singleTweet.replace(/\n/g, ' ')}"`);
    console.log(`★ Phoenix Critic Score: ${xOutput.singleTweetEvaluation.totalScore} / 10.0`);

    // Save 16:9 Terminal Card PNG
    let xTerminalCardUrl = '';
    if (xOutput.terminalCardPng) {
      const termFileName = `human_case_${c.id}_x_terminal.png`;
      const termPubPath = path.join(publicOutDir, termFileName);
      fs.writeFileSync(termPubPath, xOutput.terminalCardPng);
      xTerminalCardUrl = `/generated-tests/${termFileName}`;

      // Copy to artifact directory
      const termArtifactPath = path.join(artifactDir, termFileName);
      fs.writeFileSync(termArtifactPath, xOutput.terminalCardPng);
      console.log(`✓ 𝕏 Satori 16:9 Card saved to ${termPubPath} & artifact dir`);
    }

    // Sleep 3500ms to preserve Groq API rate limits
    console.log(`⏳ Pacing 3500ms before LinkedIn generation...`);
    await sleep(3500);

    // 2. GENERATE LINKEDIN PACKAGE (1-3-1 Post, Lead Magnet Comment, 5-Slide Carousel)
    console.log(`\n[LinkedIn Pipeline] Generating Archetype Posts & Save-Magnet Carousel...`);
    const writerOutput = await generateThreeArchetypesAndCarousel({
      userId: `human_user_${c.id}`,
      transcription: c.rawVoiceScript,
      trendHeadline: c.title,
      selectedArchetypes: [c.targetLinkedInArchetype, 'contrarian', 'playbook'],
      authorName: c.authorName,
      authorHandle: c.handle,
    });

    // Select the best post matching the target archetype
    const matchedPost = writerOutput.posts?.find((p) => p.id === c.targetLinkedInArchetype) || writerOutput.posts?.[0];
    const initialLinkedInText = matchedPost ? matchedPost.content : writerOutput.versionA;

    // Run LinkedIn Auto-Audit & Refinement via Critic
    console.log(`[LinkedIn Pipeline] Running LinkedIn Critic Auto-Audit...`);
    const liAudit = await autoAuditAndRefineDraft({
      content: initialLinkedInText,
      topic: c.title,
      productContext: c.brandContext,
      targetAudience: 'B2B Founders, CTOs & Engineering Leaders',
      minScore: 8.5,
      sourceTranscription: c.rawVoiceScript,
    });

    console.log(`✓ LinkedIn Post Audited: Score ${liAudit.evaluation.totalScore} / 10.0`);
    console.log(`  Brutal Verdict: ${liAudit.evaluation.brutalVerdict.slice(0, 100)}...`);

    // Ensure Carousel Data matches Persona & Color
    const finalCarouselData: CarouselData = {
      ...writerOutput.carousel,
      authorName: c.authorName,
      authorHandle: c.handle,
      themeColor: c.themeColor,
      proofPill: writerOutput.carousel.proofPill || `● ${c.title.slice(0, 25).toUpperCase()}`,
    };

    // Render Satori 4:5 Carousel Cover PNG & PDF
    console.log(`[LinkedIn Pipeline] Rendering Satori 4:5 Carousel Cover & PDF...`);
    let liCoverUrl = '';
    let liPdfUrl = '';
    try {
      const carouselResult = await buildSaveMagnetCarousel(finalCarouselData);
      const coverFileName = `human_case_${c.id}_li_cover.png`;
      const pdfFileName = `human_case_${c.id}_li_carousel.pdf`;

      const coverPubPath = path.join(publicOutDir, coverFileName);
      const pdfPubPath = path.join(publicOutDir, pdfFileName);

      fs.writeFileSync(coverPubPath, carouselResult.coverPng);
      fs.writeFileSync(pdfPubPath, carouselResult.carouselPdf);

      liCoverUrl = `/generated-tests/${coverFileName}`;
      liPdfUrl = `/generated-tests/${pdfFileName}`;

      // Copy to artifact directory
      fs.writeFileSync(path.join(artifactDir, coverFileName), carouselResult.coverPng);
      fs.writeFileSync(path.join(artifactDir, pdfFileName), carouselResult.carouselPdf);
      console.log(`✓ LinkedIn 4:5 Cover PNG & PDF saved to ${publicOutDir} & artifact dir`);
    } catch (cErr: any) {
      console.warn(`[LinkedIn Carousel Render Warning] Case ${c.id}:`, cErr?.message || cErr);
    }

    // Assemble unified Omnichannel record
    const caseRecord = {
      id: c.id,
      title: c.title,
      topic: c.topic,
      authorName: c.authorName,
      handle: c.handle,
      rawVoiceScript: c.rawVoiceScript,
      // 𝕏 Package
      x: {
        targetFormat: c.targetXFormat,
        singleTweet: xOutput.singleTweet,
        singleTweetWeight,
        singleTweetEvaluation: {
          totalScore: xOutput.singleTweetEvaluation.totalScore,
          breakdown: xOutput.singleTweetEvaluation.breakdown,
          roasts: xOutput.singleTweetEvaluation.roasts,
          feedback: xOutput.singleTweetEvaluation.feedback,
        },
        thread: xOutput.thread,
        terminalCardUrl: xTerminalCardUrl,
      },
      // LinkedIn Package
      linkedin: {
        targetArchetype: c.targetLinkedInArchetype,
        postContent: liAudit.finalContent,
        wordCount: liAudit.finalContent.split(/\s+/).filter(Boolean).length,
        firstCommentLeadMagnet: writerOutput.firstCommentText,
        criticEvaluation: {
          totalScore: liAudit.evaluation.totalScore,
          breakdown: liAudit.evaluation.breakdown,
          brutalVerdict: liAudit.evaluation.brutalVerdict,
          viralPotential: liAudit.evaluation.viralPotential,
          feedback: liAudit.evaluation.feedback,
        },
        carouselData: finalCarouselData,
        coverUrl: liCoverUrl,
        pdfUrl: liPdfUrl,
      },
    };

    // Save individual case JSON
    const caseJsonPath = path.join(localCasesDir, `human_case_${c.id}.json`);
    fs.writeFileSync(caseJsonPath, JSON.stringify(caseRecord, null, 2));
    allCaseOutputs.push(caseRecord);

    console.log(`✓ Successfully completed Case ${c.id}!`);

    // Pacing delay between test cases
    if (i < HUMAN_TEST_CASES_6_TO_10.length - 1) {
      console.log(`⏳ Sleeping 4000ms before Case ${HUMAN_TEST_CASES_6_TO_10[i + 1].id} to prevent rate limiting...`);
      await sleep(4000);
    }
  }

  // Save Master Dataset
  const masterPath = path.join(process.cwd(), 'local_test_data', 'human_cases_6_to_10_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(allCaseOutputs, null, 2));
  console.log(`\n🎉 All Cases 6-10 successfully synthesized and saved to ${masterPath}`);
}

main().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});

