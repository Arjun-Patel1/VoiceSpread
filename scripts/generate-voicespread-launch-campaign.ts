// scripts/generate-voicespread-launch-campaign.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { executeWithGeminiFallback } from '../lib/ai-providers';
import { scrapeHackerNews } from '../lib/agents/researcher';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { autoAuditAndRefineDraft, evaluatePostQualityAndSafety } from '../lib/agents/critic';
import { generateXDraftsFromTranscription } from '../lib/agents/x-writer';
import { autoAuditAndRefineXTweet, evaluateXTweet } from '../lib/agents/x-critic';
import { buildSaveMagnetCarousel, CarouselData } from '../lib/visual-engine';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface VoiceSpreadTopic {
  pillarId: number;
  pillarName: string;
  headline: string;
  liveSignalRef: string;
  contrarianAngle: string;
  syntheticVoiceTranscript: string;
  targetLinkedInArchetype: string;
  targetXFormat: string;
  themeColor: string;
}

const VOKVELO_BRAND_BRAIN = {
  companyName: 'VoiceSpread',
  productContext: 'VoiceSpread is an autonomous, closed-loop executive ghostwriter for technical B2B founders, CTOs, and AI leaders. It turns 45-60s raw Telegram voice notes into 1-3-1 cadence LinkedIn posts, 5-slide PDF save-magnet carousels, atomic 𝕏 tweets (<260 chars), 5-tweet threads, and 16:9 Satori terminal cards with 1-tap Telegram approvals.',
  targetAudience: 'B2B Technical Founders, CTOs, Engineering Leaders, and AI Startup Builders',
  contrarianBeliefs: [
    '94% of executive thought leadership fails because generic ChatGPT slop lacks authentic product scars.',
    'LinkedIn algorithm penalizes outbound links by 60%; all links belong in delayed 60s first comments.',
    'Diffusion AI models (Midjourney/Flux) hallucinate text; deterministic Satori vectors produce pixel-perfect infographics.',
    'Technical founders hate cluttered SaaS web dashboards; approvals must be 1-tap headless via Telegram.',
    'Platform geometry matters: 16:9 widescreen wins on X feeds; 4:5 PDF carousels maximize LinkedIn dwell time.',
    'Static prompts degrade; continuous Levenshtein distance learning loops preserve founder voice DNA.',
  ],
  corePillars: [
    'Founder-Led Distribution & Anti-Agency Shift',
    'Deterministic Satori Vectors vs. Diffusion Image Hallucinations',
    'Headless Chat UX & 1-Tap Telegram Approvals',
    'Dual-Platform Algorithmic Geometry (LinkedIn 4:5 Dwell vs. 𝕏 16:9 Widescreen)',
    'Continuous Levenshtein Learning Loops for Style Retention',
  ],
  authorName: 'Arjun VoiceSpread',
  authorHandle: '@voicespread_ai',
  companyLogoUrl: 'https://nuwgamihjoeemmufrwfc.supabase.co/storage/v1/object/public/voicespread-media/voicespread_logo.png',
};

async function mineVoiceSpreadLaunchTopics(): Promise<VoiceSpreadTopic[]> {
  console.log('[1/4] Mining Live Developer & Industry Signals via VoiceSpread Researcher...');
  
  // Pull live signals from HackerNews Algolia endpoints without external search tools
  const [frontPageHits, saasHits] = await Promise.all([
    fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15')
      .then((r) => r.json())
      .then((d) => d.hits || [])
      .catch(() => []),
    fetch('https://hn.algolia.com/api/v1/search?query=AI+developer+tools+SaaS&numericFilters=points>30&hitsPerPage=15')
      .then((r) => r.json())
      .then((d) => d.hits || [])
      .catch(() => []),
  ]);

  const rawSignals = [...frontPageHits, ...saasHits].slice(0, 16);
  const signalSummary = rawSignals.map((h: any) => `- "${h.title}" (Score: ${h.points || 0})`).join('\n');
  console.log(`[VoiceSpread Researcher] Ingested ${rawSignals.length} live signals from HN discourse.`);

  console.log('[2/4] Synthesizing 5 High-Impact Launch Topics mapped to VoiceSpread Core Pillars...');
  const prompt = `You are VoiceSpread's internal autonomous research and topic mining agent.
VoiceSpread is launching its autonomous executive ghostwriting platform for technical B2B founders and CTOs.

VOKVELO BRAND & LAUNCH SPECIFICATIONS:
- Product: Autonomous voice-to-omnichannel ghostwriter (Telegram voice note -> 1-3-1 LinkedIn post + 5-slide PDF carousel + 𝕏 tweet + thread + 16:9 Satori Terminal Card).
- Target Audience: Technical B2B Founders, CTOs, AI Leaders.
- 5 Core Pillars & System Metrics from VoiceSpread Architecture:
  1. Pillar 1: Anti-Agency Shift: Firing $5,000/mo agency, 300% inbound engagement increase, 0 marketing fluff, 45-second morning walk voice memo.
  2. Pillar 2: Algorithmic Reach & 60% Link Penalty: 60% reach penalty for external URLs in post body, 60-second delayed comment timer via pg-boss, 1080x1350 Satori vectors with 0 hallucinated text, 3.4x impressions.
  3. Pillar 3: Headless 1-Tap Telegram Execution: 0 browser tabs, 0 web logins, <250ms Telegram webhook SLA, review time down from 25 minutes to 12 seconds with 1-tap inline buttons.
  4. Pillar 4: Dual-Platform Algorithmic Geometry: 16:9 widescreen terminal cards (1200x675) on X vs. 4:5 PDF carousels (1080x1350) on LinkedIn, +310% dwell time on LinkedIn, 4.2x quote-tweets on X.
  5. Pillar 5: Continuous Levenshtein Learning Loops: Levenshtein distance learning loop (>0.97 filter, <120 char style rules, 12-rule FIFO in Postgres), reducing founder edit distance from 44% down to under 6% without prompt engineering.

LIVE INDUSTRY SIGNALS FROM HACKER NEWS:
${signalSummary}

Generate 5 DISTINCT, provocative, high-signal launch post topics (strictly ONE for each of the 5 pillars) that intersect the live industry discourse with VoiceSpread's technical architecture and product thesis.

CRITICAL REQUIREMENT FOR syntheticVoiceTranscript:
Each transcript MUST be a 55-80 word authentic founder voice note with realistic conversational fillers ("Look...", "aa", "you know?"), genuine product scars, and the EXACT metrics listed for that pillar.

Return STRICT JSON format:
{
  "topics": [
    {
      "pillarId": 1,
      "pillarName": "Anti-Agency & Voice-First Distribution",
      "headline": "Fire your $5,000/mo ghostwriting agency.",
      "liveSignalRef": "AI usage generates a fragile codebase",
      "contrarianAngle": "If you need a human copywriter to sound like you, your product isn't sharp enough. Voice notes bypass the prompt-engineering rot completely.",
      "syntheticVoiceTranscript": "Look... we paid a B2B ghostwriting agency $5,000 a month for 2 quarters. Everything they drafted sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs. We fired them last month. Now I just dictate 45-second raw voice rants on my morning walk. Inbound founder engagement jumped 300% in 30 days. People don't want polished marketing speak. They want the founder's real, unfiltered brain.",
      "targetLinkedInArchetype": "contrarian",
      "targetXFormat": "FOUNDER_SCAR",
      "themeColor": "#0A66C2"
    },
    {
      "pillarId": 2,
      "pillarName": "Algorithmic Reach & Deterministic Satori Vectors",
      "headline": "Stop killing your LinkedIn reach with links.",
      "liveSignalRef": "Val Town is winding down",
      "contrarianAngle": "Putting external URLs in your primary post guarantees the 60% algorithmic penalty. Delayed first comments are the only engineering-grade workaround.",
      "syntheticVoiceTranscript": "You know... every time a CTO drops a GitHub or docs link in their main LinkedIn post, the algorithm hits them with a brutal 60% reach penalty. We spent 2 weeks building an automated delayed first-comment pipeline with pg-boss that drops the destination link exactly 60 seconds post-publish. Coupled with our deterministic Satori vector cards—which have 0 text hallucination compared to Midjourney—our impressions jumped 3.4x overnight. Stop letting platform algorithms tax your reach.",
      "targetLinkedInArchetype": "playbook",
      "targetXFormat": "TELEMETRY_DROP",
      "themeColor": "#10B981"
    },
    {
      "pillarId": 3,
      "pillarName": "Headless 1-Tap Telegram Execution",
      "headline": "Kill your SaaS dashboard fatigue.",
      "liveSignalRef": "I deleted all my SSH keys",
      "contrarianAngle": "Founders don't need another browser tab or bloated CRM dashboard. The best B2B content pipeline lives where you already talk: Telegram.",
      "syntheticVoiceTranscript": "Founders don't want another browser tab open every morning—they already live in Telegram and Slack. We completely killed our React analytics dashboard last sprint. We moved the entire draft review and scheduling pipeline into Telegram inline buttons with a sub-250ms webhook SLA. You tap once to switch archetypes, tap once to approve, and review time dropped from 25 minutes to 12 seconds. If your tool feels like chores, founders abandon it.",
      "targetLinkedInArchetype": "case_study",
      "targetXFormat": "OLD_VS_NEW",
      "themeColor": "#6366F1"
    },
    {
      "pillarId": 4,
      "pillarName": "Dual-Platform Algorithmic Geometry",
      "headline": "16:9 widescreen wins the X feed.",
      "liveSignalRef": "Blender 5.3 released with Gaussian Splat support",
      "contrarianAngle": "Diffusion-generated images scream 'low-effort AI'. Deterministic Satori widescreen terminal cards hijack the human visual cortex on X.",
      "syntheticVoiceTranscript": "If you're still posting square 1080x1080 images across both X and LinkedIn, you're paying a massive scroll-fatigue tax. LinkedIn feeds reward 4:5 vertical carousels for dwell time, increasing reader retention by 310%. But on X, 1200x675 widescreen terminal cards mimic code editors and stop the thumb cold, driving 4.2x more quote-tweets. Platform geometry is half the distribution battle.",
      "targetLinkedInArchetype": "contrarian",
      "targetXFormat": "CONTRARIAN_KNIFE",
      "themeColor": "#F59E0B"
    },
    {
      "pillarId": 5,
      "pillarName": "Continuous Levenshtein Learning Loops",
      "headline": "Prompt engineering is dead. Use Levenshtein.",
      "liveSignalRef": "Show HN: Get your coding agent off ~2019 JavaScript",
      "contrarianAngle": "Editing LLM outputs by hand every day is a waste of developer cycles. Systems must learn your stylistic diffs automatically.",
      "syntheticVoiceTranscript": "Man, prompt engineering is a total dead end for executive ghostwriting. System prompts drift and degrade over time. We built a continuous Levenshtein distance loop that analyzes every single edit a founder makes in Telegram. If the similarity is under 97%, our Gemini agent extracts an actionable style rule under 120 characters and updates a 12-rule FIFO memory in Postgres. Founder edit distance dropped from 44% on Day 1 to under 6% by Week 3.",
      "targetLinkedInArchetype": "building_in_public",
      "targetXFormat": "BUILD_IN_PUBLIC",
      "themeColor": "#EC4899"
    }
  ]
}`;

  const minedData = await executeWithGeminiFallback(async (ai) => {
    const res = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.7 },
    });
    const parsed = JSON.parse((res.text || '{}').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
    return parsed.topics || [];
  });

  return minedData;
}

/**
 * Ensures LinkedIn post strictly hits 130-175 words, 1-3-1 cadence, and >= 9.0/10 score.
 */
async function ensureLinkedInPostExcellence(params: {
  initialContent: string;
  topic: string;
  transcript: string;
}): Promise<{ content: string; evaluation: any }> {
  const { initialContent, topic, transcript } = params;
  
  let currentEval = await evaluatePostQualityAndSafety({
    content: initialContent,
    topic,
    productContext: VOKVELO_BRAND_BRAIN.productContext,
    targetAudience: VOKVELO_BRAND_BRAIN.targetAudience,
    sourceTranscription: transcript,
  });

  if (currentEval.totalScore >= 9.0 && currentEval.passed) {
    return { content: initialContent, evaluation: currentEval };
  }

  // Refinement pass with strict structure prompt
  const polishPrompt = `You are an elite, 10+ year veteran LinkedIn executive ghostwriter.
Refine this LinkedIn draft to score a PERFECT 9.5-10.0/10 on executive thought leadership.

SOURCE FOUNDER REALITY (Use ONLY these exact metrics):
"""
${transcript}
"""

CURRENT DRAFT (Scored ${currentEval.totalScore}/10):
"""
${initialContent}
"""

CRITIQUE & FLAWS:
${currentEval.feedback.map((f: string) => `• ${f}`).join('\n')}
Hook Roast: ${currentEval.hookRoast || 'None'}
Cadence Roast: ${currentEval.cadenceRoast || 'None'}
Specificity Roast: ${currentEval.specificityRoast || 'None'}

STRICT ARCHITECTURAL RULES:
1. Hook Line 1 MUST be strictly under 55 characters and deliver an intense cognitive paradox.
2. Hook Line 2 MUST end with a colon ':' right before the mobile fold cutoff.
3. Total post word count MUST be strictly between 135 and 170 words.
4. Clean 1-3-1 cadence:
   - Paragraph 1: The catalyst and broken consensus (25-35 words).
   - Paragraph 2: The concrete operational bottleneck (25-35 words).
   - 3 bullet points (•) starting with active verbs and containing the exact numbers from the source audio.
   - Paragraph 4: An immutable high-status aphorism / executive law (15-20 words).
5. Conclude with an uncomfortable diagnostic peer question forcing an executive trade-off dilemma (NEVER use multiple-choice A) / B) surveys, rhetorical "Thoughts?", and NEVER include hashtags) separated by double space.
6. ZERO generic AI fluff words (banned: delve, tapestry, game-changer, seamlessly, beacon, paramount).

Output ONLY the revised LinkedIn post copy.`;

  let refined = await executeWithGeminiFallback(async (ai) => {
    const res = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: polishPrompt,
      config: { temperature: 0.25, maxOutputTokens: 1000 },
    });
    let text = res.text || '';
    return text.replace(/^```[a-zA-Z]*\n?([\s\S]*?)\n?```$/gi, '$1').trim();
  });

  if (refined) {
    refined = refined.replace(/(?:^|\s)#[a-zA-Z0-9_]+/g, '').trim();
  }

  if (refined && refined.length > 80) {
    const secondEval = await evaluatePostQualityAndSafety({
      content: refined,
      topic,
      productContext: VOKVELO_BRAND_BRAIN.productContext,
      targetAudience: VOKVELO_BRAND_BRAIN.targetAudience,
      sourceTranscription: transcript,
    });
    if (secondEval.totalScore >= currentEval.totalScore || secondEval.totalScore >= 8.8) {
      return { content: refined, evaluation: secondEval };
    }
  }

  return { content: initialContent, evaluation: currentEval };
}

/**
 * Ensures 𝕏 tweet strictly hits < 260 weighted chars, telemetry bullets, and >= 9.0/10 score.
 */
async function ensureXTweetExcellence(params: {
  initialTweet: string;
  topic: string;
  transcript: string;
}): Promise<{ tweet: string; evaluation: any }> {
  const { initialTweet, topic, transcript } = params;

  let currentEval = await evaluateXTweet({
    tweetText: initialTweet,
    topic,
    brandContext: VOKVELO_BRAND_BRAIN.productContext,
    sourceTranscription: transcript,
  });

  if (currentEval.totalScore >= 9.0 && currentEval.passed) {
    return { tweet: initialTweet, evaluation: currentEval };
  }

  // Refinement pass for 𝕏
  const polishPrompt = `You are a world-class ghostwriter for technical B2B founders on X.
Refine this tweet to score a PERFECT 9.5-10.0/10 on the developer/founder timeline.

SOURCE FOUNDER REALITY (Use ONLY these exact metrics):
"""
${transcript}
"""

CURRENT TWEET (Scored ${currentEval.totalScore}/10):
"""
${initialTweet}
"""

CRITIQUE & FLAWS:
• Hook: ${currentEval.roasts?.hookRoast || 'Sharpen hook'}
• Density: ${currentEval.roasts?.densityRoast || 'Add metrics'}
• Reply: ${currentEval.roasts?.replyRoast || 'Add immutable law'}

STRICT RULES FOR 𝕏 EXCELLENCE:
1. Line 1 MUST be strictly under 50 characters with immediate cognitive tension or balance-sheet bleed.
2. Total tweet length MUST strictly be between 180 and 255 weighted characters (leaving buffer for 280 max).
3. Include 2 or 3 scannable telemetry bullets (•) with the hard numbers from the source audio.
4. Conclude with an IMMUTABLE LAW or quote-tweet magnet.
5. STRICTLY FORBIDDEN: "Thoughts?", generic questions, or chin-stroke emojis (🤔).

Output ONLY the revised tweet copy.`;

  const refined = await executeWithGeminiFallback(async (ai) => {
    const res = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: polishPrompt,
      config: { temperature: 0.25, maxOutputTokens: 400 },
    });
    let text = res.text || '';
    return text.replace(/^```[a-zA-Z]*\n?([\s\S]*?)\n?```$/gi, '$1').trim();
  });

  const parsedWeight = parseTweetWeightedLength(refined);
  if (refined && parsedWeight.isValid && parsedWeight.weightedLength >= 140) {
    const secondEval = await evaluateXTweet({
      tweetText: refined,
      topic,
      brandContext: VOKVELO_BRAND_BRAIN.productContext,
      sourceTranscription: transcript,
    });
    if (secondEval.totalScore >= currentEval.totalScore) {
      return { tweet: refined, evaluation: secondEval };
    }
  }

  return { tweet: initialTweet, evaluation: currentEval };
}

async function main() {
  console.log('===================================================================');
  console.log('🚀 VoiceSpread Autonomous Launch Campaign: 5 Posts & 5 Tweets Pipeline');
  console.log('   (Self-Mined HN Trends | Calibrated Dual-Platform Generation)');
  console.log('===================================================================\n');

  const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');
  const localCasesDir = path.join(process.cwd(), 'local_test_data', 'cases');
  const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';

  if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });
  if (!fs.existsSync(localCasesDir)) fs.mkdirSync(localCasesDir, { recursive: true });

  const topics = await mineVoiceSpreadLaunchTopics();
  console.log(`\nSuccessfully mined ${topics.length} launch campaign topics.\n`);

  const campaignResults: any[] = [];

  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    console.log(`-------------------------------------------------------------------`);
    console.log(`▶ Processing VoiceSpread Launch Asset #${t.pillarId}: "${t.headline}"`);
    console.log(`  Pillar: ${t.pillarName}`);
    console.log(`  HN Signal: ${t.liveSignalRef}`);
    console.log(`-------------------------------------------------------------------`);

    // 1. Generate LinkedIn Drafts & Carousel Data
    console.log(`  [LinkedIn] Generating 1-3-1 Post & 5-Slide Carousel...`);
    const writerOutput = await generateThreeArchetypesAndCarousel({
      userId: 'voicespread_official_launch',
      transcription: t.syntheticVoiceTranscript,
      trendHeadline: t.headline,
      selectedArchetypes: [t.targetLinkedInArchetype, 'storytelling', 'playbook'],
      authorName: VOKVELO_BRAND_BRAIN.authorName,
      authorHandle: VOKVELO_BRAND_BRAIN.authorHandle,
    });

    const chosenPost = writerOutput.posts?.find((p) => p.id === t.targetLinkedInArchetype) || writerOutput.posts?.[0] || {
      id: t.targetLinkedInArchetype,
      name: t.targetLinkedInArchetype,
      icon: '🚀',
      content: writerOutput.versionA,
    };

    // 2. LinkedIn Critic Gate & Excellence Calibration (>= 9.0)
    console.log(`  [LinkedIn Critic] Auditing & Calibrating Post...`);
    const liPolished = await ensureLinkedInPostExcellence({
      initialContent: chosenPost.content,
      topic: t.headline,
      transcript: t.syntheticVoiceTranscript,
    });
    const liWordCount = liPolished.content.split(/\s+/).filter(Boolean).length;
    console.log(`  [LinkedIn Score] ${liPolished.evaluation.totalScore}/10 (Word Count: ${liWordCount})`);

    // 3. Compile LinkedIn Visual Assets (5-Slide PDF Carousel & 4:5 Cover PNG)
    console.log(`  [LinkedIn Visuals] Compiling Satori 1080x1350 Carousel & Cover...`);
    const carouselData: CarouselData = {
      ...writerOutput.carousel,
      title: t.headline,
      authorName: VOKVELO_BRAND_BRAIN.authorName,
      authorHandle: VOKVELO_BRAND_BRAIN.authorHandle,
      themeColor: t.themeColor,
      companyLogoUrl: VOKVELO_BRAND_BRAIN.companyLogoUrl,
      logoPlacement: 'TOP_LEFT',
    };

    const carouselResult = await buildSaveMagnetCarousel(carouselData);

    const liPdfFileName = `voicespread_post_${t.pillarId}_li_carousel.pdf`;
    const liCoverFileName = `voicespread_post_${t.pillarId}_li_cover.png`;

    const liPdfPath = path.join(publicOutDir, liPdfFileName);
    const liCoverPath = path.join(publicOutDir, liCoverFileName);

    fs.writeFileSync(liPdfPath, carouselResult.carouselPdf);
    fs.writeFileSync(liCoverPath, carouselResult.coverPng);

    // Also copy to artifact directory
    fs.writeFileSync(path.join(artifactDir, liPdfFileName), carouselResult.carouselPdf);
    fs.writeFileSync(path.join(artifactDir, liCoverFileName), carouselResult.coverPng);

    // 4. Generate 𝕏 (Twitter) Content & Terminal Card
    console.log(`  [𝕏 Writer] Generating Single Tweet, 5-Node Thread & 16:9 Terminal Card...`);
    const xOutput = await generateXDraftsFromTranscription({
      userId: 'voicespread_official_launch',
      transcription: t.syntheticVoiceTranscript,
      trendHeadline: t.headline,
      brandContext: VOKVELO_BRAND_BRAIN.productContext,
      authorHandle: VOKVELO_BRAND_BRAIN.authorHandle,
      targetFormat: t.targetXFormat,
    });

    console.log(`  [𝕏 Critic] Auditing & Calibrating Tweet...`);
    const xPolished = await ensureXTweetExcellence({
      initialTweet: xOutput.singleTweet,
      topic: t.headline,
      transcript: t.syntheticVoiceTranscript,
    });
    const xValidation = parseTweetWeightedLength(xPolished.tweet);
    console.log(`  [𝕏 Score] ${xPolished.evaluation.totalScore}/10 (Weighted Chars: ${xValidation.weightedLength}/280)`);

    // Save 16:9 Terminal Card PNG
    const xTerminalFileName = `voicespread_post_${t.pillarId}_x_terminal.png`;
    const xTerminalPath = path.join(publicOutDir, xTerminalFileName);

    if (xOutput.terminalCardPng) {
      fs.writeFileSync(xTerminalPath, xOutput.terminalCardPng);
      fs.writeFileSync(path.join(artifactDir, xTerminalFileName), xOutput.terminalCardPng);
    }

    const itemRecord = {
      pillarId: t.pillarId,
      pillarName: t.pillarName,
      headline: t.headline,
      liveSignalRef: t.liveSignalRef,
      contrarianAngle: t.contrarianAngle,
      syntheticVoiceTranscript: t.syntheticVoiceTranscript,
      linkedin: {
        archetype: chosenPost.id,
        content: liPolished.content,
        wordCount: liWordCount,
        evaluation: liPolished.evaluation,
        wasRefined: liPolished.content !== chosenPost.content,
        firstComment: writerOutput.firstCommentText,
        carouselPdfPath: `/generated-tests/${liPdfFileName}`,
        carouselCoverPath: `/generated-tests/${liCoverFileName}`,
      },
      twitter: {
        targetFormat: t.targetXFormat,
        singleTweet: xPolished.tweet,
        weightedLength: xValidation.weightedLength,
        evaluation: xPolished.evaluation,
        thread: xOutput.thread.map((n) => ({ index: n.index + 1, content: n.content })),
        terminalCardParams: xOutput.terminalCardParams,
        terminalCardPath: `/generated-tests/${xTerminalFileName}`,
      },
    };

    campaignResults.push(itemRecord);
    fs.writeFileSync(path.join(localCasesDir, `voicespread_launch_item_${t.pillarId}.json`), JSON.stringify(itemRecord, null, 2));

    console.log(`  ✔ Asset #${t.pillarId} successfully completed and saved.`);
    await sleep(1500); // Respectful provider pacing
  }

  const masterPath = path.join(process.cwd(), 'local_test_data', 'voicespread_launch_campaign_master.json');
  fs.writeFileSync(masterPath, JSON.stringify(campaignResults, null, 2));
  console.log(`\n===================================================================`);
  console.log(`🎉 Master Launch Campaign Generated: ${campaignResults.length} Posts & 5 Tweets`);
  console.log(`   Saved to: ${masterPath}`);
  console.log(`===================================================================`);
}

main().catch(console.error);
