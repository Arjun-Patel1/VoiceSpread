// scripts/generate-human-five-omnichannel.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { generateXDraftsFromTranscription, XWriterOutput } from '../lib/agents/x-writer';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { autoAuditAndRefineDraft, evaluatePostQualityAndSafety } from '../lib/agents/critic';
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

const HUMAN_TEST_CASES: HumanCaseInput[] = [
  {
    id: 1,
    title: 'The Small Model vs. Heavy LLM Cost Trap',
    topic: 'Switching high-frequency extraction, classification, and JSON pipelines from heavy reasoning models to lightweight, low-latency models (e.g., Llama 3.3 on Groq or Gemini Flash).',
    rawVoiceScript: `Umm, look... founders are, aa, basically burning like, what, forty percent of their seed money just, you know, calling massive frontier models for stupid things. Like, why call a reasoning model just to parse a JSON or—or tag a webhook? We split our agent router, uh, last Tuesday. Now like, eighty-five percent of our extraction runs on, umm, Groq and Flash in under four hundred milliseconds. Our token bill literally, aa, dropped eighty-two percent overnight. Stop using—stop using a sledgehammer to crack a peanut, man.`,
    authorName: 'Siddharth Rao',
    handle: '@siddharth_builds',
    targetXFormat: 'CONTRARIAN_KNIFE',
    targetLinkedInArchetype: 'contrarian',
    brandContext: 'Founder & AI Architect specializing in high-throughput inference & token cost optimization.',
    themeColor: '#0A66C2',
  },
  {
    id: 2,
    title: 'Killing 10k Cold Emails for Custom Teardowns',
    topic: 'Spam filter crackdowns destroying cold outreach volume; pivoting from automated mass sequences to hyper-personalized 60-second Loom/voice teardowns.',
    rawVoiceScript: `Every, aa, sales guru on my feed is bragging about, uh, using AI bots to blast ten thousand emails a day. But... but open rates across the board are completely cratering—like below five percent this quarter. We stopped. We completely, umm, killed automated sequences last month. Now we just record, aa, eight custom sixty-second audio teardowns a day for tier-one accounts. Booking rates jumped from, uh, zero to twenty-six percent. Volume is cheap, you know? Intentional—intentional relevance is what actually converts.`,
    authorName: 'Elena Rostova',
    handle: '@elena_gtm',
    targetXFormat: 'OLD_VS_NEW',
    targetLinkedInArchetype: 'case_study',
    brandContext: 'Head of GTM & B2B Growth Architect for Enterprise SaaS.',
    themeColor: '#10B981',
  },
  {
    id: 3,
    title: 'Embedded Edge SQLite vs. Expensive Vector DBs',
    topic: 'Tearing out dedicated vector infrastructure (Pinecone/Weaviate) for in-memory embedded storage (sqlite-vec or pgvector) when embedding sizes fit into RAM.',
    rawVoiceScript: `So, uh, we were spending almost three hundred dollars a month on a managed vector database... and then I realized our entire customer embedding set fits in, like, aa, forty megabytes of memory. Forty megs! We ripped it out yesterday. Put it straight into, umm, in-memory SQLite right on the edge. Latency went from, what, two hundred milliseconds down to, uh, four milliseconds. And the bill is literally zero. Don't—don't pay for cluster scale when your data fits in a table, honestly.`,
    authorName: 'Marcus Vance',
    handle: '@marcus_dev',
    targetXFormat: 'TELEMETRY_DROP',
    targetLinkedInArchetype: 'building_in_public',
    brandContext: 'Systems Engineer & Edge Database Specialist.',
    themeColor: '#6366F1',
  },
  {
    id: 4,
    title: 'Headless Chat UX vs. Cluttered Web Dashboards',
    topic: 'Chat-native / headless SaaS (approvals via Telegram or Slack buttons) replacing complex React browser dashboards for daily founder workflows.',
    rawVoiceScript: `Founders just... umm, they don't want another browser tab open every single morning, right? They already live in Telegram and Slack. So, aa, we killed our analytics dashboard completely. Moved the whole review flow into, uh, Telegram inline buttons. You just tap once, approve, and, you know, go on with your day. If your software needs a twenty-minute onboarding call just to show someone the UI... you didn't build a product, man. You built—you built chores.`,
    authorName: 'Tenzin Choedon',
    handle: '@tenzin_ship',
    targetXFormat: 'REPLY_MAGNET',
    targetLinkedInArchetype: 'purple_cow',
    brandContext: 'Head of Product & Mobile UX Architect.',
    themeColor: '#F59E0B',
  },
  {
    id: 5,
    title: 'The $49 Paid Onboarding Churn Filter',
    topic: 'Killing 14-day free trials to eliminate API abusers and compute-heavy tire-kickers; instituting a paid diagnostic setup fee for day-one profitability.',
    rawVoiceScript: `Umm, the classic fourteen-day free trial is... honestly, it's financial suicide for an AI startup in 2026. People just, aa, abuse your API credits and bounce. We killed the free trial three weeks ago. Added a, uh, mandatory forty-nine dollar setup audit instead. Yeah, signups dropped by, like, sixty percent... but our conversion to paid jumped to seventy-eight percent, and we're actually profitable day one. If someone won't pay fifty bucks to try your tool, they're never—they're never gonna pay five hundred to keep it.`,
    authorName: 'Devika Nambiar',
    handle: '@devika_saas',
    targetXFormat: 'FOUNDER_SCAR',
    targetLinkedInArchetype: 'playbook',
    brandContext: 'SaaS Founder & Bootstrapped Capital Efficiency Advocate.',
    themeColor: '#EC4899',
  },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  console.log('===================================================================');
  console.log('🚀 Executing Omnichannel Dual-Platform Human Voice Test Pipeline');
  console.log('   (5 Test Cases | 𝕏 + LinkedIn + Satori Images | Rate-Limit Protected)');
  console.log('===================================================================\n');

  const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
  const localCasesDir = path.join(process.cwd(), 'local_test_data', 'cases');
  const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';

  if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
  if (!fs.existsSync(localCasesDir)) fs.mkdirSync(localCasesDir, { recursive: true });

  const allCaseOutputs: any[] = [];

  for (let i = 0; i < HUMAN_TEST_CASES.length; i++) {
    const c = HUMAN_TEST_CASES[i];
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

    // Sleep 1800ms between 𝕏 and LinkedIn pipelines
    console.log(`⏳ Pacing 1800ms before LinkedIn generation...`);
    await sleep(1800);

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
    if (i < HUMAN_TEST_CASES.length - 1) {
      console.log(`⏳ Sleeping 2000ms before Case ${HUMAN_TEST_CASES[i + 1].id} to prevent rate limiting...`);
      await sleep(2000);
    }
  }

  // Save Master Dataset
  const masterPath = path.join(process.cwd(), 'local_test_data', 'human_five_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(allCaseOutputs, null, 2));
  console.log(`\n🎉 All 5 Human Voice Cases successfully synthesized and saved to ${masterPath}`);
}

main().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});

