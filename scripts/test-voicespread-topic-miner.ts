import 'dotenv/config';
import { executeWithGeminiFallback } from '../lib/ai-providers';
import { scrapeHackerNews } from '../lib/agents/researcher';

async function mineVoiceSpreadLaunchTopics() {
  console.log('Fetching live HN signals via VoiceSpread researcher...');
  const [frontPageRes, devToolsRes] = await Promise.all([
    fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15').then(r => r.json()),
    fetch('https://hn.algolia.com/api/v1/search?query=AI+developer+tools+SaaS&numericFilters=points>30&hitsPerPage=15').then(r => r.json()),
  ]);

  const rawHits = [...(frontPageRes.hits || []), ...(devToolsRes.hits || [])];
  const liveSignals = rawHits.slice(0, 15).map((h: any) => `- "${h.title}" (Score: ${h.points})`).join('\n');
  console.log('Live signals compiled (15 items):\n', liveSignals);

  console.log('\nRunning VoiceSpread Gemini Topic Miner for 5 distinct launch topics...');
  const prompt = `You are VoiceSpread's internal autonomous research and topic mining agent.
VoiceSpread is launching its autonomous executive ghostwriting platform for technical B2B founders and CTOs.

VOKVELO BRAND & LAUNCH SPECIFICATIONS:
- Product: Autonomous voice-to-omnichannel ghostwriter (Telegram voice note -> 1-3-1 LinkedIn post + 5-slide PDF carousel + 𝕏 tweet + thread + 16:9 Satori Terminal Card).
- Target Audience: Technical B2B Founders, CTOs, AI Leaders.
- 5 Core Pillars:
  1. The Anti-Agency Shift: Firing $5k/mo ghostwriters and generic AI slop for authentic founder voice notes.
  2. Algorithmic Reach & The 60% Link Penalty: Delayed first-comment strategy and deterministic Satori vectors vs. diffusion image hallucinations.
  3. Headless 1-Tap Telegram Execution: Killing browser tab fatigue and bloated SaaS dashboards for chat-native inline approvals.
  4. Platform Algorithmic Geometry: Why 16:9 widescreen wins on X feeds while 4:5 carousels dominate LinkedIn dwell time.
  5. Continuous Levenshtein Learning Loops: Turning founder edits into permanent style rules without prompt engineering.

LIVE INDUSTRY SIGNALS FROM HACKER NEWS:
${liveSignals}

Generate 5 DISTINCT, provocative, high-signal launch post topics (one for each pillar) that intersect the live industry discourse with VoiceSpread's technical architecture and product thesis.

Return STRICT JSON format:
{
  "topics": [
    {
      "pillarId": 1,
      "pillarName": "Anti-Agency & Voice-First Distribution",
      "headline": "Punchy headline under 60 chars",
      "liveSignalRef": "Which HN trend or market reality this connects to",
      "contrarianAngle": "The polarizing or contrarian thesis",
      "syntheticVoiceTranscript": "A natural 35-50 word spoken thought note in authentic founder voice with 1-2 realistic fillers ('look...', 'aa', 'you know?') describing the exact engineering/operational scar and lesson",
      "targetLinkedInArchetype": "contrarian",
      "targetXFormat": "FOUNDER_SCAR",
      "themeColor": "#0A66C2"
    }
  ]
}`;

  const res = await executeWithGeminiFallback(async (ai) => {
    const result = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.7 },
    });
    return JSON.parse((result.text || '{}').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
  });

  console.log('Mined 5 Launch Topics:', JSON.stringify(res, null, 2));
}

mineVoiceSpreadLaunchTopics().catch(console.error);
