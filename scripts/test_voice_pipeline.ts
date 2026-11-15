import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { transcribeVoiceWithGroq } from '../workers/telegram-router';
import { generateThreeArchetypesAndCarousel } from '../lib/agents/writer';
import { buildSaveMagnetCarousel } from '../lib/visual-engine';

interface VoiceTestCase {
  id: string;
  category: string;
  audioFile: string;
  expectedEntities: string[];
  trendingTopic?: string;
}

const VOICE_TESTS: VoiceTestCase[] = [
  {
    id: 'VOICE_01_AI_ARCHITECTURE',
    category: 'AI_ARCHITECTURE',
    audioFile: 'VOICE_01_AI_ARCHITECTURE.mp3',
    expectedEntities: ['Supabase', 'pg-boss', 'Postgres', 'Redis', 'Pinecone', '98%'],
    trendingTopic: 'Solo Founder Architecture (Supabase pg-boss vs Distributed Microservices)',
  },
  {
    id: 'VOICE_02_GTM_OUTBOUND',
    category: 'GTM_OUTBOUND',
    audioFile: 'VOICE_02_GTM_OUTBOUND.mp3',
    expectedEntities: ['cold emails', 'open rates', '5%', '26%', 'audio teardowns'],
    trendingTopic: 'Death of Mass AI Cold Email & Rise of Intentional Outbound',
  },
  {
    id: 'VOICE_03_SAAS_PRICING',
    category: 'SAAS_PRICING',
    audioFile: 'VOICE_03_SAAS_PRICING.mp3',
    expectedEntities: ['14-day', '$49', '60%', '78%', 'free trial'],
    trendingTopic: 'Killing Free Trials for Paid Onboarding Audits',
  },
];

async function runVoicePipelineAudit() {
  console.log('========================================================================');
  console.log('🎙️ VOICESPREAD AUTOMATED VOICE PIPELINE END-TO-END TEST SUITE');
  console.log('Testing: Real Audio File -> Groq Whisper Large v3 Turbo -> Writer -> Satori');
  console.log('========================================================================\n');

  const testAudioDir = path.join(process.cwd(), 'test_audio');
  const outputDir = path.join(process.cwd(), 'local_test_data');
  const mediaDir = path.join(process.cwd(), 'public', 'generated-tests');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(mediaDir, { recursive: true });

  const auditReport: any[] = [];

  for (const test of VOICE_TESTS) {
    console.log(`\n------------------------------------------------------------------------`);
    console.log(`[TEST] ${test.id} (${test.category})`);
    console.log(`------------------------------------------------------------------------`);

    const audioFilePath = path.join(testAudioDir, test.audioFile);
    if (!fs.existsSync(audioFilePath)) {
      console.error(`❌ Audio file not found at: ${audioFilePath}`);
      continue;
    }

    const audioBuffer = fs.readFileSync(audioFilePath);
    console.log(`📁 Loaded audio: ${test.audioFile} (${(audioBuffer.length / 1024).toFixed(1)} KB)`);

    // Stage 1: Audio Transcription via Groq Whisper with Tech Vocabulary Prompting
    const whisperStartTime = Date.now();
    let transcription: string;
    try {
      transcription = await transcribeVoiceWithGroq(audioBuffer);
    } catch (err) {
      console.error(`❌ Whisper transcription failed for ${test.id}:`, err);
      continue;
    }
    const whisperDurationMs = Date.now() - whisperStartTime;

    console.log(`⏱️ Groq Whisper Latency: ${whisperDurationMs}ms`);
    console.log(`📝 Raw Transcription:\n"${transcription.trim()}"\n`);

    // Entity Retention Check
    const entityChecks = test.expectedEntities.map((entity) => {
      // Flexible matching for numbers/percentages
      const re = new RegExp(entity.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
      const found = re.test(transcription);
      return { entity, found };
    });

    console.log('🔍 Entity Verification:');
    entityChecks.forEach((ec) => {
      console.log(`   ${ec.found ? '✅' : '⚠️'} ${ec.entity}: ${ec.found ? 'RETAINED' : 'PHONETIC DRIFT'}`);
    });

    // Stage 2: Full Synthesis (Writer LLM + Visual Engine Satori Carousel)
    const pipelineStartTime = Date.now();
    console.log(`\n🚀 Executing Full Synthesis (3 Archetypes + 5-Slide Satori PDF Carousel)...`);

    const writerResult = await generateThreeArchetypesAndCarousel({
      userId: 'test_voice_runner_user',
      transcription: transcription.trim(),
      trendHeadline: test.trendingTopic,
    });

    const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(
      writerResult.carousel
    );
    const pipelineDurationMs = Date.now() - pipelineStartTime;
    const totalDurationMs = whisperDurationMs + pipelineDurationMs;

    console.log(`⏱️ Writer & Visuals Latency: ${pipelineDurationMs}ms`);
    console.log(`⚡ Total Pipeline Latency: ${totalDurationMs}ms (${(totalDurationMs / 1000).toFixed(2)}s)`);

    // Verify Output Integrity
    const hasVersionA = !!writerResult.versionA && writerResult.versionA.length > 50;
    const hasVersionB = !!writerResult.versionB && writerResult.versionB.length > 50;
    const hasVersionC = !!writerResult.versionC && writerResult.versionC.length > 50;
    const hasCarousel = !!carouselPdf && carouselPdf.length > 1000;
    const hasCoverPng = !!coverPng && coverPng.length > 1000;
    const hasComment = !!writerResult.firstCommentText && writerResult.firstCommentText.length > 20;

    console.log('\n📊 Output Integrity Check:');
    console.log(`   ${hasVersionA ? '✅' : '❌'} Version A (Contrarian): ${writerResult.versionA?.length || 0} chars`);
    console.log(`   ${hasVersionB ? '✅' : '❌'} Version B (Storytelling): ${writerResult.versionB?.length || 0} chars`);
    console.log(`   ${hasVersionC ? '✅' : '❌'} Version C (Playbook): ${writerResult.versionC?.length || 0} chars`);
    console.log(`   ${hasCarousel ? '✅' : '❌'} 5-Slide PDF Carousel: ${carouselPdf?.length || 0} bytes`);
    console.log(`   ${hasCoverPng ? '✅' : '❌'} Cover PNG: ${coverPng?.length || 0} bytes`);
    console.log(`   ${hasComment ? '✅' : '❌'} Contextual Lead Magnet Comment: "${writerResult.firstCommentText}"`);

    // Save visual assets
    const pdfPath = path.join(mediaDir, `${test.id}_carousel.pdf`);
    const coverPath = path.join(mediaDir, `${test.id}_cover.png`);
    if (carouselPdf) fs.writeFileSync(pdfPath, carouselPdf);
    if (coverPng) fs.writeFileSync(coverPath, coverPng);

    const testSummary = {
      testId: test.id,
      category: test.category,
      audioFileSize: audioBuffer.length,
      latency: {
        whisperMs: whisperDurationMs,
        writerAndVisualsMs: pipelineDurationMs,
        totalMs: totalDurationMs,
        within12sBudget: totalDurationMs <= 12000,
      },
      transcription: transcription.trim(),
      entityChecks,
      generated: {
        versionA: writerResult.versionA,
        versionB: writerResult.versionB,
        versionC: writerResult.versionC,
        firstCommentText: writerResult.firstCommentText,
        aiImagePrompt: (writerResult as any).aiImagePrompt,
        carouselPdfBytes: carouselPdf?.length,
        coverPngBytes: coverPng?.length,
        pdfPath,
        coverPath,
      },
    };

    auditReport.push(testSummary);
    fs.writeFileSync(path.join(outputDir, `${test.id}_result.json`), JSON.stringify(testSummary, null, 2));
  }

  // Save Master Report
  const masterReportPath = path.join(outputDir, 'voice_pipeline_audit_master.json');
  fs.writeFileSync(masterReportPath, JSON.stringify(auditReport, null, 2));

  console.log('\n========================================================================');
  console.log(`🏁 Voice Pipeline Audit Complete! Results saved to:`);
  console.log(`   ${masterReportPath}`);
  console.log('========================================================================\n');
}

runVoicePipelineAudit().catch((err) => {
  console.error('Fatal Voice Pipeline Audit Error:', err);
  process.exit(1);
});
