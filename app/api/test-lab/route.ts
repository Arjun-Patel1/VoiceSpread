import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { generateThreeArchetypesAndCarousel } from '@/lib/agents/writer';
import { filterAndClassifyWithGemini } from '@/lib/agents/researcher';
import { extractStyleRuleWithGemini } from '@/lib/agents/learning-loop';
import { buildSaveMagnetCarousel, CarouselData } from '@/lib/visual-engine';
import { generateCustomAiImageBuffer } from '@/lib/ai-image';
import { generateXDraftsFromTranscription } from '@/lib/agents/x-writer';
import { parseTweetWeightedLength } from '@/lib/x-text-validator';

// Local storage directory for local testing - never writes to Supabase / R2
const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'local_test_data');

function ensureDirectories() {
  if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
    fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
  }
  const mediaLocalDir = path.join(LOCAL_STORAGE_DIR, 'media');
  if (!fs.existsSync(mediaLocalDir)) {
    fs.mkdirSync(mediaLocalDir, { recursive: true });
  }
  const publicOutputDir = path.join(process.cwd(), 'public', 'generated-tests');
  if (!fs.existsSync(publicOutputDir)) {
    fs.mkdirSync(publicOutputDir, { recursive: true });
  }
  return { publicOutputDir, mediaLocalDir };
}

export async function GET(req: NextRequest) {
  try {
    ensureDirectories();
    const url = new URL(req.url);
    const runId = url.searchParams.get('runId');
    if (runId) {
      const runFile = path.join(LOCAL_STORAGE_DIR, `${runId}.json`);
      if (fs.existsSync(runFile)) {
        const runData = JSON.parse(fs.readFileSync(runFile, 'utf8'));

        // If slideImageUrls is missing or incomplete, generate all 5 PNGs on the fly
        if (
          runData.summaryOutput?.carousel &&
          (!runData.summaryOutput.slideImageUrls || runData.summaryOutput.slideImageUrls.length < 5)
        ) {
          try {
            const { slidePngs } = await buildSaveMagnetCarousel(
              runData.summaryOutput.carousel
            );
            const { publicOutputDir } = ensureDirectories();
            const mediaLocalDir = path.join(LOCAL_STORAGE_DIR, 'media');
            if (!fs.existsSync(mediaLocalDir)) {
              fs.mkdirSync(mediaLocalDir, { recursive: true });
            }

            const slideImageUrls: string[] = [];
            slidePngs.forEach((slideBuf, idx) => {
              const slideNumber = idx + 1;
              const slideFileName = `${runId}_slide_${slideNumber}.png`;
              fs.writeFileSync(path.join(publicOutputDir, slideFileName), slideBuf);
              fs.writeFileSync(path.join(mediaLocalDir, slideFileName), slideBuf);
              slideImageUrls.push(`/generated-tests/${slideFileName}`);
            });

            runData.summaryOutput.slideImageUrls = slideImageUrls;
            runData.summaryOutput.previewImageUrl = slideImageUrls[0] || runData.summaryOutput.previewImageUrl;
            if (runData.agents?.visualEngine) {
              runData.agents.visualEngine.slideImageUrls = slideImageUrls;
            }
            fs.writeFileSync(runFile, JSON.stringify(runData, null, 2), 'utf8');
          } catch (renderErr) {
            console.error('Failed to retroactively render slides for', runId, renderErr);
          }
        }

        return NextResponse.json({ run: runData });
      }
      return NextResponse.json({ error: 'Run not found' }, { status: 404 });
    }

    const historyFile = path.join(LOCAL_STORAGE_DIR, 'history.json');
    if (!fs.existsSync(historyFile)) {
      return NextResponse.json({ runs: [] });
    }
    const data = fs.readFileSync(historyFile, 'utf8');
    const runs = JSON.parse(data || '[]');
    return NextResponse.json({ runs });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message, runs: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { publicOutputDir, mediaLocalDir } = ensureDirectories();
    const body = await req.json();
    const {
      promptText,
      trendHeadline,
      authorName = 'Test Founder',
      authorHandle = '@founder',
      themeColor = '#0A66C2',
      targetPlatform = 'both', // 'linkedin' | 'x' | 'both'
      simulateModel = 'groq', // 'groq' | 'local_mock'
      runGeminiAuditor = true,
      runGeminiLearning = true,
      sampleHumanEdit = '',
      selectedArchetypes = ['contrarian', 'storytelling', 'playbook'],
      companyLogoUrl,
      logoPlacement = 'TOP_LEFT',
      visualMode = 'both', // 'satori' | 'ai_art' | 'both'
    } = body;

    if (!promptText || promptText.trim().length === 0) {
      return NextResponse.json(
        { error: 'Prompt or Command cannot be empty.' },
        { status: 400 }
      );
    }

    const testId = `test_${Date.now()}`;
    const overallStartTime = Date.now();

    // Agent outputs tracker
    const agentsData: {
      groqGhostwriter?: {
        model: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        output: any;
        error?: string;
      };
      xGhostwriter?: {
        model: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        output: any;
        error?: string;
      };
      geminiAuditor?: {
        model: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        output: any;
        error?: string;
      };
      geminiLearningLoop?: {
        model: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        output: any;
        error?: string;
      };
      visualEngine?: {
        engine: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        previewImageUrl: string | null;
        publishPdfUrl: string | null;
        slideImageUrls?: string[];
        localCoverPath?: string;
        localPdfPath?: string;
        error?: string;
      };
      aiImageEngine?: {
        engine: string;
        status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
        durationMs: number;
        imageUrl: string | null;
        prompt?: string;
        error?: string;
      };
    } = {};

    // --------------------------------------------------------------------------
    // 1. Agent: Groq Ghostwriter (LinkedIn Archetypes + Carousel Script)
    // --------------------------------------------------------------------------
    let writerOutput: any = null;
    const groqStartTime = Date.now();

    if (targetPlatform !== 'x') {
      try {
        if (simulateModel === 'local_mock') {
          process.env.TEST_FORCE_MOCK = 'true';
          writerOutput = await generateThreeArchetypesAndCarousel({
            userId: 'local-test-user',
            transcription: promptText,
            trendHeadline: trendHeadline || undefined,
            selectedArchetypes,
          });
          delete process.env.TEST_FORCE_MOCK;

          if (writerOutput?.carousel) {
            if (authorName) writerOutput.carousel.authorName = authorName;
            if (authorHandle) writerOutput.carousel.authorHandle = authorHandle;
            if (themeColor) writerOutput.carousel.themeColor = themeColor;
            if (companyLogoUrl) writerOutput.carousel.companyLogoUrl = companyLogoUrl;
            if (logoPlacement) writerOutput.carousel.logoPlacement = logoPlacement;
          }

          agentsData.groqGhostwriter = {
            model: 'Offline Mock Simulator',
            status: 'SUCCESS',
            durationMs: Date.now() - groqStartTime,
            output: writerOutput,
          };
        } else {
          writerOutput = await generateThreeArchetypesAndCarousel({
            userId: 'local-test-user',
            transcription: promptText,
            trendHeadline: trendHeadline || undefined,
            selectedArchetypes,
          });

          if (writerOutput?.carousel) {
            if (authorName) writerOutput.carousel.authorName = authorName;
            if (authorHandle) writerOutput.carousel.authorHandle = authorHandle;
            if (themeColor) writerOutput.carousel.themeColor = themeColor;
            if (companyLogoUrl) writerOutput.carousel.companyLogoUrl = companyLogoUrl;
            if (logoPlacement) writerOutput.carousel.logoPlacement = logoPlacement;
          }

          agentsData.groqGhostwriter = {
            model: process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b',
            status: 'SUCCESS',
            durationMs: Date.now() - groqStartTime,
            output: writerOutput,
          };
        }
      } catch (groqErr: any) {
        agentsData.groqGhostwriter = {
          model: process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b',
          status: 'FAILED',
          durationMs: Date.now() - groqStartTime,
          output: null,
          error: groqErr?.message || String(groqErr),
        };
      }
    } else {
      agentsData.groqGhostwriter = {
        model: 'Skipped (𝕏 Mode)',
        status: 'SKIPPED',
        durationMs: 0,
        output: null,
      };
    }

    // --------------------------------------------------------------------------
    // 1b. Agent: 𝕏 (Twitter) Ghostwriter & Phoenix Ranking Critic Subsystem
    // --------------------------------------------------------------------------
    let xOutput: any = null;
    const xStartTime = Date.now();

    if (targetPlatform === 'x' || targetPlatform === 'both') {
      try {
        const xDraftResult = await generateXDraftsFromTranscription({
          userId: 'local-test-user',
          transcription: promptText,
          trendHeadline: trendHeadline || undefined,
          brandContext: `${authorName} (${authorHandle}) - Technical Founder & AI Engineer`,
          authorHandle,
        });

        let xTerminalCardUrl: string | null = null;
        const xTerminalCardFileName = `${testId}_x_terminal.png`;
        if (xDraftResult.terminalCardPng) {
          fs.writeFileSync(path.join(publicOutputDir, xTerminalCardFileName), xDraftResult.terminalCardPng);
          fs.writeFileSync(path.join(mediaLocalDir, xTerminalCardFileName), xDraftResult.terminalCardPng);
          xTerminalCardUrl = `/generated-tests/${xTerminalCardFileName}`;
        }

        const singleWeight = parseTweetWeightedLength(xDraftResult.singleTweet);

        xOutput = {
          archetype: xDraftResult.archetype,
          singleTweet: xDraftResult.singleTweet,
          singleTweetWeight: singleWeight,
          evaluation: xDraftResult.singleTweetEvaluation,
          thread: xDraftResult.thread,
          terminalCardUrl: xTerminalCardUrl,
          terminalCardParams: xDraftResult.terminalCardParams,
          isTrackAFallback: xDraftResult.isTrackAFallback,
        };

        agentsData.xGhostwriter = {
          model: process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b',
          status: 'SUCCESS',
          durationMs: Date.now() - xStartTime,
          output: xOutput,
        };
      } catch (xErr: any) {
        console.warn('[Test Lab] X Ghostwriter error:', xErr);
        agentsData.xGhostwriter = {
          model: process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b',
          status: 'FAILED',
          durationMs: Date.now() - xStartTime,
          output: null,
          error: xErr?.message || String(xErr),
        };
      }
    } else {
      agentsData.xGhostwriter = {
        model: 'Skipped (LinkedIn Mode)',
        status: 'SKIPPED',
        durationMs: 0,
        output: null,
      };
    }

    // --------------------------------------------------------------------------
    // 2. Agent: Google Gemini 2.5 Flash Brand Safety & Pillar Alignment Auditor
    // --------------------------------------------------------------------------
    if (runGeminiAuditor) {
      const geminiStartTime = Date.now();
      try {
        const testItem = {
          headline: trendHeadline || promptText.slice(0, 80),
          summary: promptText,
          sourceUrl: 'https://localhost/test-article',
          source: 'HN' as const,
        };

        const corePillars = [
          'Engineering Architecture & Distributed Systems',
          'Autonomous AI Workflows & Developer Productivity',
          'B2B SaaS Growth, Unit Economics & Founder Strategy',
          'Zero-Slop Content Distribution',
        ];

        const auditorResult = await filterAndClassifyWithGemini(testItem, corePillars);
        agentsData.geminiAuditor = {
          model: 'gemini-3.5-flash-lite',
          status: 'SUCCESS',
          durationMs: Date.now() - geminiStartTime,
          output: auditorResult,
        };
      } catch (geminiErr: any) {
        agentsData.geminiAuditor = {
          model: 'gemini-3.5-flash-lite',
          status: 'FAILED',
          durationMs: Date.now() - geminiStartTime,
          output: null,
          error: geminiErr?.message || String(geminiErr),
        };
      }
    } else {
      agentsData.geminiAuditor = {
        model: 'gemini-3.5-flash-lite',
        status: 'SKIPPED',
        durationMs: 0,
        output: null,
      };
    }

    // --------------------------------------------------------------------------
    // 3. Agent: Google Gemini Levenshtein Learning Loop Extractor
    // --------------------------------------------------------------------------
    if (runGeminiLearning) {
      const learningStartTime = Date.now();
      try {
        const originalDraft = writerOutput?.versionA || promptText;
        const editedVersion =
          sampleHumanEdit && sampleHumanEdit.trim().length > 0
            ? sampleHumanEdit
            : `${originalDraft.split('\n')[0]}\n\n(Edited by Founder): Cut corporate fluff. Replaced passive voice with direct tactical step.`;

        const extractedRule = await extractStyleRuleWithGemini(originalDraft, editedVersion);
        agentsData.geminiLearningLoop = {
          model: 'gemini-3.5-flash-lite',
          status: 'SUCCESS',
          durationMs: Date.now() - learningStartTime,
          output: {
            originalExcerpt: originalDraft.slice(0, 160) + '...',
            editedExcerpt: editedVersion.slice(0, 160) + '...',
            learnedStyleRule: extractedRule,
          },
        };
      } catch (learningErr: any) {
        agentsData.geminiLearningLoop = {
          model: 'gemini-3.5-flash-lite',
          status: 'FAILED',
          durationMs: Date.now() - learningStartTime,
          output: null,
          error: learningErr?.message || String(learningErr),
        };
      }
    } else {
      agentsData.geminiLearningLoop = {
        model: 'gemini-3.5-flash-lite',
        status: 'SKIPPED',
        durationMs: 0,
        output: null,
      };
    }

    // --------------------------------------------------------------------------
    // 4. Agent: Local Visual Engine (Satori SVG + Resvg PNG + PDF-lib)
    // --------------------------------------------------------------------------
    let coverPngFileName = `${testId}_cover.png`;
    let carouselPdfFileName = `${testId}_carousel.pdf`;
    let coverPngPath = path.join(publicOutputDir, coverPngFileName);
    let carouselPdfPath = path.join(publicOutputDir, carouselPdfFileName);

    const visualStartTime = Date.now();
    if (visualMode === 'satori' || visualMode === 'both') {
      try {
        if (writerOutput?.carousel) {
          const { coverPng, carouselPdf, slidePngs } = await buildSaveMagnetCarousel(
            writerOutput.carousel as CarouselData
          );
          // Write to public for direct web serving
          fs.writeFileSync(coverPngPath, coverPng);
          fs.writeFileSync(carouselPdfPath, carouselPdf);

          // Also write persistent copy in local_test_data/media
          fs.writeFileSync(path.join(mediaLocalDir, coverPngFileName), coverPng);
          fs.writeFileSync(path.join(mediaLocalDir, carouselPdfFileName), carouselPdf);

          // Save all 5 individual slide PNGs to public and local storage
          const slideImageUrls: string[] = [];
          slidePngs.forEach((slideBuf, idx) => {
            const slideNumber = idx + 1;
            const slideFileName = `${testId}_slide_${slideNumber}.png`;
            fs.writeFileSync(path.join(publicOutputDir, slideFileName), slideBuf);
            fs.writeFileSync(path.join(mediaLocalDir, slideFileName), slideBuf);
            slideImageUrls.push(`/generated-tests/${slideFileName}`);
          });

          agentsData.visualEngine = {
            engine: 'Satori SVG + Resvg PNG + PDF-lib',
            status: 'SUCCESS',
            durationMs: Date.now() - visualStartTime,
            previewImageUrl: `/generated-tests/${coverPngFileName}`,
            publishPdfUrl: `/generated-tests/${carouselPdfFileName}`,
            slideImageUrls,
            localCoverPath: `local_test_data/media/${coverPngFileName}`,
            localPdfPath: `local_test_data/media/${carouselPdfFileName}`,
          };
        } else {
          agentsData.visualEngine = {
            engine: 'Satori SVG + Resvg PNG + PDF-lib',
            status: 'SKIPPED',
            durationMs: 0,
            previewImageUrl: null,
            publishPdfUrl: null,
            error: 'No carousel data provided by Ghostwriter',
          };
        }
      } catch (renderErr: any) {
        console.error('Visual Engine local render error:', renderErr);
        agentsData.visualEngine = {
          engine: 'Satori SVG + Resvg PNG + PDF-lib',
          status: 'FAILED',
          durationMs: Date.now() - visualStartTime,
          previewImageUrl: null,
          publishPdfUrl: null,
          error: renderErr?.message || String(renderErr),
        };
      }
    } else {
      agentsData.visualEngine = {
        engine: 'Satori SVG + Resvg PNG + PDF-lib',
        status: 'SKIPPED',
        durationMs: 0,
        previewImageUrl: null,
        publishPdfUrl: null,
      };
    }

    // --------------------------------------------------------------------------
    // 4b. Agent: AI Editorial Art Engine (Pollinations.ai / Cloudflare Flux)
    // --------------------------------------------------------------------------
    let aiArtFileName = `${testId}_ai_art.png`;
    let aiArtFilePath = path.join(publicOutputDir, aiArtFileName);
    let aiImageUrl: string | null = null;
    const aiImageStartTime = Date.now();

    if (visualMode === 'ai_art' || visualMode === 'both') {
      try {
        const textForArt = `${promptText}\n\n${writerOutput?.versionA || ''}`.trim();
        const firstLineHook = writerOutput?.versionA?.split('\n')[0] || promptText.slice(0, 80);
        const { buffer: artBuf, prompt: synthesizedPrompt } = await generateCustomAiImageBuffer(
          textForArt,
          undefined,
          {
            authorName,
            authorHandle,
            hookHeadline: firstLineHook,
          }
        );
        fs.writeFileSync(aiArtFilePath, artBuf);
        fs.writeFileSync(path.join(mediaLocalDir, aiArtFileName), artBuf);
        aiImageUrl = `/generated-tests/${aiArtFileName}`;

        agentsData.aiImageEngine = {
          engine: 'Pollinations.ai (Flux 1080x1350 Editorial)',
          status: 'SUCCESS',
          durationMs: Date.now() - aiImageStartTime,
          imageUrl: aiImageUrl,
          prompt: synthesizedPrompt,
        };
      } catch (aiImgErr: any) {
        console.warn('AI Image Engine local generation warning:', aiImgErr);
        agentsData.aiImageEngine = {
          engine: 'Pollinations.ai (Flux 1080x1350 Editorial)',
          status: 'FAILED',
          durationMs: Date.now() - aiImageStartTime,
          imageUrl: null,
          error: aiImgErr?.message || String(aiImgErr),
        };
      }
    } else {
      agentsData.aiImageEngine = {
        engine: 'Pollinations.ai (Flux 1080x1350 Editorial)',
        status: 'SKIPPED',
        durationMs: 0,
        imageUrl: null,
      };
    }

    const totalDurationMs = Date.now() - overallStartTime;

    // --------------------------------------------------------------------------
    // 5. Structure & Save Complete Local Diagnostic Record
    // --------------------------------------------------------------------------
    const completeTestRecord = {
      id: testId,
      timestamp: new Date().toISOString(),
      totalDurationMs,
      input: {
        promptText,
        trendHeadline: trendHeadline || null,
        authorName,
        authorHandle,
        themeColor,
        sampleHumanEdit: sampleHumanEdit || null,
      },
      // Individual Agent Audits & Outputs
      agents: agentsData,
      // Aggregated summary output for immediate consumption
      summaryOutput: {
        versionA: writerOutput?.versionA || null,
        versionB: writerOutput?.versionB || null,
        versionC: writerOutput?.versionC || null,
        posts: writerOutput?.posts || (writerOutput ? [
          { id: 'purple_cow', name: 'Purple Cow (Remarkable)', icon: '🐮', content: writerOutput.versionA },
          { id: 'storytelling', name: 'Storytelling', icon: '📖', content: writerOutput.versionB },
          { id: 'playbook', name: 'Playbook', icon: '📐', content: writerOutput.versionC },
        ] : []),
        firstCommentText: writerOutput?.firstCommentText || null,
        carousel: writerOutput?.carousel || null,
        previewImageUrl: agentsData.visualEngine?.previewImageUrl || null,
        publishPdfUrl: agentsData.visualEngine?.publishPdfUrl || null,
        slideImageUrls: agentsData.visualEngine?.slideImageUrls || [agentsData.visualEngine?.previewImageUrl].filter(Boolean) as string[],
        aiImageUrl: agentsData.aiImageEngine?.imageUrl || null,
        aiImagePrompt: agentsData.aiImageEngine?.prompt || null,
        xOutput: xOutput || null,
      },
    };

    // Stored strictly in local JSON file
    const testRecordFile = path.join(LOCAL_STORAGE_DIR, `${testId}.json`);
    fs.writeFileSync(testRecordFile, JSON.stringify(completeTestRecord, null, 2), 'utf8');

    // Update history index with status breakdown
    const historyFile = path.join(LOCAL_STORAGE_DIR, 'history.json');
    let history: any[] = [];
    if (fs.existsSync(historyFile)) {
      try {
        history = JSON.parse(fs.readFileSync(historyFile, 'utf8') || '[]');
      } catch {
        history = [];
      }
    }

    history.unshift({
      id: testId,
      timestamp: completeTestRecord.timestamp,
      totalDurationMs,
      promptSnippet: promptText.slice(0, 80),
      agentsStatus: {
        groq: agentsData.groqGhostwriter?.status || 'N/A',
        xGhostwriter: agentsData.xGhostwriter?.status || 'N/A',
        geminiAuditor: agentsData.geminiAuditor?.status || 'N/A',
        geminiLearning: agentsData.geminiLearningLoop?.status || 'N/A',
        visualEngine: agentsData.visualEngine?.status || 'N/A',
      },
      previewImageUrl: completeTestRecord.summaryOutput.previewImageUrl,
      publishPdfUrl: completeTestRecord.summaryOutput.publishPdfUrl,
      aiImageUrl: completeTestRecord.summaryOutput.aiImageUrl,
      xTerminalCardUrl: xOutput?.terminalCardUrl || null,
      xCriticScore: xOutput?.evaluation?.totalScore || null,
    });

    if (history.length > 50) history = history.slice(0, 50);
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), 'utf8');

    return NextResponse.json({
      success: true,
      data: completeTestRecord,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Local Test Lab Error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
