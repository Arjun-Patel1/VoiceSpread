import { executeWithGroqFallback, executeWithGeminiFallback } from '@/lib/ai-providers';
import { parseTweetWeightedLength, safelyCompressTweet } from '@/lib/x-text-validator';
import { autoAuditAndRefineXTweet, XCriticEvaluation } from '@/lib/agents/x-critic';
import { renderXTerminalCardPng, XTerminalCardParams } from '@/lib/visual-engine-x';
import { getXHooksPromptBlock } from '@/lib/constants/x-hooks-library';
import { getXClosuresPromptBlock } from '@/lib/constants/x-closures-library';
import { wrapInSecurePromptBoundary, getPromptSecurityInstructionBlock } from '@/lib/security/prompt-guard';

export interface XThreadNode {
  index: number;
  content: string;
  tweetId?: string;
  status: 'PENDING' | 'PUBLISHED' | 'FAILED';
  weightedLength: number;
}

export interface XWriterOutput {
  archetype: string;
  singleTweet: string;
  singleTweetEvaluation: XCriticEvaluation;
  thread: XThreadNode[];
  terminalCardParams: XTerminalCardParams;
  terminalCardPng?: Buffer;
  isTrackAFallback: boolean;
}

/**
 * Transforms raw transcription into 10/10 level X (Twitter) content:
 * Generates both an Atomic Single Tweet (<280 weighted chars) and a 4-5 Tweet Tactical Thread.
 */
export async function generateXDraftsFromTranscription(params: {
  userId: string;
  transcription: string;
  trendHeadline?: string;
  brandContext?: string;
  authorHandle?: string;
  targetFormat?: string;
}): Promise<XWriterOutput> {
  const {
    transcription,
    trendHeadline = 'Production AI Systems & Engineering Architecture',
    brandContext = 'Staff AI Engineer & Technical Founder',
    authorHandle = '@founder',
    targetFormat,
  } = params;

  // Check if source contains empirical numbers
  const hasNumbers = /[0-9]+(?:%|\$|ms|s|x|k|m|gb|mb|qps)?/i.test(transcription);

  const ghostwriterPrompt = `You are an elite, 10+ year veteran ghostwriter for technical founders and Staff AI Engineers on X (Twitter).
Transform the following raw transcription into category-defining, high-signal X content.
${targetFormat ? `TARGET FORMAT TO ADOPT: ${targetFormat} (optimize hook and rhythm specifically for this style).\n` : ''}

STRICT X CONSTRAINTS:
1. Zero LinkedIn preamble ("Excited to share", "Over the past 6 months"). Lead with the punchline in Line 1 (<55 chars).
2. SINGLE TWEET ARCHITECTURE (STRICTLY 180–255 weighted characters, NEVER over 260):
   - Line 1 (<55 chars): Intense counter-intuitive punchline, balance-sheet bleed, or architectural malpractice.
   - AVOID PASSIVE "We did X" OPENERS: Lead directly with the action, cost, or contrarian fact (e.g. "Fired our $5k/mo agency", "Your links are burning reach", "Prompt engineering is a trap").
   - Empty line.
   - Bulleted telemetry lines (• Metric: Old → New).
   - Closing immutable law or quote-tweet magnet.
5. STRICT METRIC INTEGRITY & ZERO-HALLUCINATION GUARD:
   - Extract metrics SOLELY from the raw transcription.
   - Format: Bulleted telemetry lines (• [Metric Name]: [Old State / Baseline] → [New State / Verified Result]).
   - ZERO-TOLERANCE RULE: NEVER invent or borrow numbers, percentages (%), dollar amounts ($), or latency (ms) that do not exist in the source transcript.
   - Do NOT confuse metrics (e.g. if the transcript says booking rate jumped 0% to 26%, do NOT label it open rate; never introduce conversion rates into a JSON parser post).
6. FOUNDER SOUNDBITE PRESERVATION (MANDATORY):
   - Locate the most memorable spoken idiom, conviction, or metaphor in the voice note (e.g., "sledgehammer to crack a peanut", "unpaid GPU subsidy for tire-kickers", "if your software needs a demo, you built chores").
   - You MUST weave that authentic founder soundbite into the single tweet closing line or hook. Never delete it in favor of generic corporate phrasing.
   - Closing Line: IMMUTABLE LAW or QUOTE-TWEET MAGNET. Strictly ZERO rhetorical questions ("Thoughts?", "What do you think?", or chin-stroke emojis 🤔). State a definitive trade-off or iron law that forces quote-tweets and debate.
3. THREAD (4-5 Tweets):
   - Tweet 1 (Hook): The bold paradox/metric + end with 🧵. (<250 chars)
   - Tweet 2 (The Bottleneck): Dissect why the naive status quo fails. (<260 chars)
   - Tweet 3 (The Core Mechanism): Technical architecture or operational resolution. (<260 chars)
   - Tweet 4 (The Empirical Levers): Concrete benchmarks or step-by-step SOP. (<260 chars)
   - Tweet 5 (Summary & Discussion): Bookmark takeaway + immutable kicker. (<260 chars)
4. DUAL-TRACK INTEGRITY: ${
    hasNumbers
      ? 'Use the exact metrics and numbers from the source transcript.'
      : 'Do NOT invent fake numbers. Focus on the qualitative architecture, decision heuristics, and engineering trade-offs.'
  }

${getXHooksPromptBlock(targetFormat)}

${getXClosuresPromptBlock(transcription + ' ' + trendHeadline)}

${getPromptSecurityInstructionBlock()}

RAW SOURCE TRANSCRIPTION:
${wrapInSecurePromptBoundary(transcription, 'x_voice_transcription')}

HEADLINE / CONTEXT: ${trendHeadline}
AUTHOR BRAND: ${brandContext}

Return strictly valid JSON with this exact schema:
{
  "archetype": "TECHNICAL_TEARDOWN",
  "singleTweet": "Punchy standalone tweet under 260 chars",
  "thread": [
    "Tweet 1 text with hook and thread emoji",
    "Tweet 2 text explaining bottleneck",
    "Tweet 3 text explaining technical mechanism",
    "Tweet 4 text with benchmark or tactical SOP",
    "Tweet 5 text with summary and peer question"
  ],
  "terminalCard": {
    "headline": "Bold 16:9 Architecture Card Headline",
    "subtext": "High-signal explanation for the terminal card",
    "tagline": "PRODUCTION ARCHITECTURE",
    "points": [
      { "label": "NAIVE TRAP", "text": "Common status quo mistake", "isPositive": false },
      { "label": "PRODUCTION FIX", "text": "VoiceSpread verified resolution", "isPositive": true }
    ]
  }
}`;

  let rawOutput: any;
  try {
    rawOutput = await executeWithGroqFallback(async (groq) => {
      const configuredModel = process.env.GROQ_WRITER_MODEL || 'openai/gpt-oss-120b';
      const modelsToTry = [configuredModel, 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
      let lastErr: any;

      for (const modelToUse of modelsToTry) {
        try {
          const res = await groq.chat.completions.create({
            model: modelToUse,
            messages: [{ role: 'user', content: ghostwriterPrompt }],
            temperature: 0.35,
            response_format: { type: 'json_object' },
            max_tokens: 2500,
          });
          let rawContent = res.choices[0]?.message?.content || '{}';
          rawContent = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
          const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
          return JSON.parse(jsonMatch ? jsonMatch[0] : rawContent);
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr;
    });
  } catch (groqErr) {
    console.warn('[X Writer] Groq throttled/unavailable, using Gemini Fallback for X Drafts...', groqErr);
    rawOutput = await executeWithGeminiFallback(async (ai) => {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        contents: ghostwriterPrompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.35,
        },
      });
      const clean = (response.text || '{}').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const jsonMatch = clean.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch ? jsonMatch[0] : clean);
    });
  }

  const rawSingleTweet = rawOutput.singleTweet || safelyCompressTweet(transcription.slice(0, 260));
  const rawThreadTexts: string[] = Array.isArray(rawOutput.thread) && rawOutput.thread.length >= 3
    ? rawOutput.thread
    : [
        `${rawSingleTweet.slice(0, 240)} 🧵`,
        '1. The Root Cause\nNaive implementations ignore state drift and latency bounds.',
        '2. The Production Mechanism\nEnforce deterministic DAG state machines and prefix prompt caching.',
        'Summary: Benchmark architecture before scaling. What is your biggest bottleneck?',
      ];

  // Pass Single Tweet through the Brutal X Critic Gate (>= 8.5/10)
  const auditResult = await autoAuditAndRefineXTweet({
    tweetText: rawSingleTweet,
    topic: trendHeadline,
    brandContext,
    minScore: 8.5,
    sourceTranscription: transcription,
  });

  // Sanitize Thread Nodes to guarantee <= 280 weighted characters per tweet
  const validatedThread: XThreadNode[] = rawThreadTexts.map((text, idx) => {
    const sanitized = safelyCompressTweet(text);
    const weight = parseTweetWeightedLength(sanitized);
    return {
      index: idx,
      content: sanitized,
      status: 'PENDING',
      weightedLength: weight.weightedLength,
    };
  });

  // Render 16:9 Satori Terminal Card (1200x675)
  const terminalCardParams: XTerminalCardParams = {
    headline: rawOutput.terminalCard?.headline || trendHeadline.slice(0, 60),
    subtext: rawOutput.terminalCard?.subtext || 'Verified production systems architecture teardown.',
    tagline: rawOutput.terminalCard?.tagline || 'SYSTEMS PLAYBOOK',
    authorHandle,
    points: rawOutput.terminalCard?.points || [
      { label: 'STATUS QUO', text: 'Unbounded loops & high latency', isPositive: false },
      { label: 'PRODUCTION SOP', text: 'Deterministic state machine & caching', isPositive: true },
    ],
  };

  let terminalCardPng: Buffer | undefined;
  try {
    terminalCardPng = await renderXTerminalCardPng(terminalCardParams);
  } catch (renderErr) {
    console.warn('[X Writer] Satori 16:9 card rendering warning:', renderErr);
  }

  return {
    archetype: rawOutput.archetype || 'TECHNICAL_TEARDOWN',
    singleTweet: auditResult.finalTweet,
    singleTweetEvaluation: auditResult.evaluation,
    thread: validatedThread,
    terminalCardParams,
    terminalCardPng,
    isTrackAFallback: !hasNumbers,
  };
}

