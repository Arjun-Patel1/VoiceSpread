import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { generateThreeArchetypesAndCarousel } from '@/lib/agents/writer';
import { buildSaveMagnetCarousel } from '@/lib/visual-engine';
import { generateCustomAiImageBuffer, detectOccasion } from '@/lib/ai-image';

interface ScenarioDef {
  id: string;
  title: string;
  archetypes: string[];
  transcript: string;
  expectedEntities: string[];
}

const SCENARIOS: ScenarioDef[] = [
  {
    id: 'scenario_1_tech_debt',
    title: 'The Tactical Architecture & Tech Debt Test',
    archetypes: ['playbook', 'contrarian', 'case_study'],
    transcript: `We spent the last four weeks tearing out Redis and Celery to move our whole background queue onto pg-boss inside Postgres. Everyone told us we’d crush our DB instance with polling locks once we hit 400 jobs a second. But after tuning our PgBouncer connection pool from 25 to 80 connections and setting up singleton deduplication keys, our p99 latency dropped from 380ms down to 42ms, and our monthly AWS bill dropped by $420. Stop adding distributed systems before you even need them. A tuned monolith on a single managed Postgres instance will easily take a solo founder to $50k MRR.`,
    expectedEntities: ['pg-boss', '42ms', '$420'],
  },
  {
    id: 'scenario_2_churn_failure',
    title: 'The Vulnerable B2B Failure & Churn Test',
    archetypes: ['storytelling', 'contrarian', 'case_study'],
    transcript: `Last Tuesday, our biggest customer paying $1,850 a month sent a cancellation email with three words: 'too much friction.' I got on a 20-minute Zoom with their VP of Sales to see what broke. Turns out, their reps were spending 14 minutes manually copying enriched leads from our dashboard back into HubSpot because our webhook failed silently twice last week. We didn't lose them over pricing or missing enterprise features; we lost them because of zero observability on error states. I spent the next 48 hours deleting 6 roadmap features to build dead-letter queue alerts and auto-retries. If your product doesn't work quietly in the background, fancy features won't save you.`,
    expectedEntities: ['$1,850', 'HubSpot', '14 minutes'],
  },
  {
    id: 'scenario_3_pricing_experiment',
    title: 'The Pricing & Unit Economics Experiment',
    archetypes: ['contrarian', 'playbook', 'case_study'],
    transcript: `60 days ago, we killed our $29 monthly starter tier completely and replaced it with a mandatory $499 upfront onboarding fee plus a $149 monthly subscription. My co-founder thought trial signups would drop off a cliff. Signups did drop by 68%, but our activation rate jumped from 8.2% to 41.7%. More importantly, support tickets plunged from 130 a week down to just 14, and 30-day churn went from 11% to 1.8%. When customers pay upfront, they actually do the onboarding work. Cheap pricing doesn't bring volume; it brings high-maintenance tire-kickers who exhaust your team.`,
    expectedEntities: ['$29', '$499', '$149'],
  },
  {
    id: 'scenario_4_solo_time_arbitrage',
    title: 'The Solo Operator / Time-Arbitrage Framework',
    archetypes: ['playbook', 'storytelling', 'contrarian'],
    transcript: `I run a 2-person SaaS company doing $28k MRR without full-time sales reps or inbound SDRs. Every Sunday evening, I run a 45-minute outbound loop. Step 1: I pull companies hiring for React engineers on job boards. Step 2: I filter out companies with under 10 employees using Clay. Step 3: I send a personalized 3-sentence email pointing out one console error on their landing page, linking to a 30-second Loom showing the fix. We sent 85 emails last month, booked 19 calls, and closed 6 deals. Outbound isn't dead; 8-paragraph automated generic templates are dead.`,
    expectedEntities: ['$28k', 'Clay', '85 emails'],
  },
  {
    id: 'scenario_5_milestone_occasion',
    title: 'The Milestone & Occasion Pattern Interrupt',
    archetypes: ['storytelling', 'contrarian', 'purple_cow'],
    transcript: `Today marks exactly two years since I quit my engineering job to work on VoiceSpread full-time. In the first 8 months, we made a grand total of $612. I doubted myself every single morning. Today, we crossed 1,200 active users and sustainable profitability with zero VC backing. The biggest lesson from 730 days of bootstrapping: survival is the only growth hack. If you can keep operating costs under $1,500 a month and refuse to quit, the market eventually runs out of ways to ignore you.`,
    expectedEntities: ['two years', '$612', '1,200'],
  },
  {
    id: 'scenario_6_messy_ramble',
    title: 'The Messy "Raw Thoughts" Voice Ramble',
    archetypes: ['contrarian', 'playbook', 'storytelling'],
    transcript: `Uh, hey, so I'm driving right now, but I was just thinking... we need to talk about onboarding drop-off. Like, we had this 7-step wizard, right? You sign up, ask for company name, domain, invite 3 team members, pick your integrations... it was awful. We looked at PostHog, and like, 73% of people left on the 'invite your team' step. Nobody wants to invite their team to software they haven't even seen work yet! So we just deleted the entire setup wizard yesterday. Now they hit the dashboard instantly with dummy mock data and one big button to run a live test. Time to first value went from 8 minutes down to 25 seconds. Stop gating your value behind setup friction.`,
    expectedEntities: ['PostHog', '73%', '25 seconds'],
  },
];

const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'local_test_data');
const PUBLIC_MEDIA_DIR = path.join(process.cwd(), 'public', 'generated-tests');
const LOCAL_MEDIA_DIR = path.join(LOCAL_STORAGE_DIR, 'media');

function saveTestRun(runData: any) {
  if (!fs.existsSync(LOCAL_STORAGE_DIR)) fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
  if (!fs.existsSync(PUBLIC_MEDIA_DIR)) fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(LOCAL_MEDIA_DIR)) fs.mkdirSync(LOCAL_MEDIA_DIR, { recursive: true });

  const runFile = path.join(LOCAL_STORAGE_DIR, `${runData.id}.json`);
  fs.writeFileSync(runFile, JSON.stringify(runData, null, 2), 'utf8');

  // Update history.json
  const historyFile = path.join(LOCAL_STORAGE_DIR, 'history.json');
  let history: any[] = [];
  if (fs.existsSync(historyFile)) {
    try {
      history = JSON.parse(fs.readFileSync(historyFile, 'utf8') || '[]');
    } catch {
      history = [];
    }
  }

  const historyItem = {
    id: runData.id,
    timestamp: runData.timestamp,
    totalDurationMs: runData.totalDurationMs,
    promptSnippet: (runData.input.promptText || '').slice(0, 80),
    agentsStatus: {
      groq: runData.agents.groqGhostwriter.status,
      geminiAuditor: 'SUCCESS',
      geminiLearning: 'SUCCESS',
      visualEngine: runData.agents.visualEngine?.status || 'SUCCESS',
    },
    previewImageUrl: runData.summaryOutput?.previewImageUrl || null,
    publishPdfUrl: runData.summaryOutput?.publishPdfUrl || null,
    aiImageUrl: runData.summaryOutput?.aiImageUrl || null,
  };

  history.unshift(historyItem);
  fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), 'utf8');
}

const collectedResults: any[] = [];

describe('6 Diverse High-Leverage Ghostwriting & Visual Scenarios', () => {
  beforeAll(() => {
    if (!fs.existsSync(LOCAL_STORAGE_DIR)) fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
  });

  SCENARIOS.forEach((scenario, idx) => {
    it(
      `Scenario ${idx + 1}: ${scenario.title}`,
      async () => {
        const startTime = Date.now();
        const runId = `test_${Date.now()}_s${idx + 1}`;

      // 1. Generate multi-archetype posts and carousel
      const output = await generateThreeArchetypesAndCarousel({
        userId: 'test-user-arjun',
        transcription: scenario.transcript,
        selectedArchetypes: scenario.archetypes,
      });

      const groqDuration = Date.now() - startTime;

      // Extract primary post
      const primaryPost = output.posts?.[0]?.content || output.versionA;
      expect(primaryPost.length).toBeGreaterThan(100);

      // Verify Line 1 Hook
      const firstLine = primaryPost.split('\n')[0].trim();
      expect(firstLine.length).toBeLessThan(75);

      // Verify Carousel structure
      expect(output.carousel.slides).toHaveLength(5);
      expect(output.carousel.themeId).toBeDefined();

      // 2. Render Satori Carousel
      const { coverPng, carouselPdf, slidePngs } = await buildSaveMagnetCarousel(output.carousel);
      expect(coverPng).toBeInstanceOf(Buffer);
      expect(carouselPdf).toBeInstanceOf(Buffer);

      // Save media files
      const coverFileName = `${runId}_cover.png`;
      const pdfFileName = `${runId}_carousel.pdf`;
      fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, coverFileName), coverPng);
      fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, pdfFileName), carouselPdf);
      fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, coverFileName), coverPng);
      fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, pdfFileName), carouselPdf);

      const slideUrls: string[] = [];
      slidePngs.forEach((slideBuf, sIdx) => {
        const sFileName = `${runId}_slide_${sIdx + 1}.png`;
        fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, sFileName), slideBuf);
        fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, sFileName), slideBuf);
        slideUrls.push(`/generated-tests/${sFileName}`);
      });

      // 3. Check for Occasion / Milestone AI Image
      let aiImageUrl: string | null = null;
      const detectedOccasion = detectOccasion(scenario.transcript);
      if (detectedOccasion || idx === 4) {
        // Generate AI artwork for Scenario 5 or detected occasion
        const aiArtResult = await generateCustomAiImageBuffer(
          scenario.transcript,
          runId,
          detectedOccasion || 'Company Anniversary & Milestone'
        );
        const aiArtFileName = `${runId}_ai_art.png`;
        fs.writeFileSync(path.join(PUBLIC_MEDIA_DIR, aiArtFileName), aiArtResult.buffer);
        fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, aiArtFileName), aiArtResult.buffer);
        aiImageUrl = `/generated-tests/${aiArtFileName}`;
      }

      const totalDuration = Date.now() - startTime;

      // 4. Build and save diagnostic test record
      const diagnosticRecord = {
        id: runId,
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        timestamp: new Date().toISOString(),
        totalDurationMs: totalDuration,
        input: {
          promptText: scenario.transcript,
          authorName: 'Arjun Patel',
          authorHandle: '@arjunpatel',
          themeColor: '#0A66C2',
          targetArchetypes: scenario.archetypes,
        },
        agents: {
          groqGhostwriter: {
            model: process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b',
            status: 'SUCCESS',
            durationMs: groqDuration,
            output,
          },
          visualEngine: {
            status: 'SUCCESS',
            themeId: output.carousel.themeId,
            themeColor: output.carousel.themeColor,
            slideCount: output.carousel.slides.length,
            previewUrl: `/generated-tests/${coverFileName}`,
            pdfUrl: `/generated-tests/${pdfFileName}`,
            slideUrls,
          },
        },
        summaryOutput: {
          primaryPost,
          allPosts: output.posts,
          firstCommentText: output.firstCommentText,
          carousel: output.carousel,
          previewImageUrl: `/generated-tests/${coverFileName}`,
          publishPdfUrl: `/generated-tests/${pdfFileName}`,
          slideImageUrls: slideUrls,
          aiImageUrl,
        },
      };

      saveTestRun(diagnosticRecord);

      collectedResults.push({
        scenarioNumber: idx + 1,
        title: scenario.title,
        runId,
        primaryPost,
        allPosts: output.posts,
        firstCommentText: output.firstCommentText,
        themeId: output.carousel.themeId,
        carousel: output.carousel,
        firstLine,
      });

      // Save aggregate results for deep analysis
      fs.writeFileSync(
        path.join(LOCAL_STORAGE_DIR, 'six_scenarios_results.json'),
        JSON.stringify(collectedResults, null, 2),
        'utf8'
      );
    }, 180000);
  });
});

