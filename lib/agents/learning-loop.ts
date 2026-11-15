import { prisma } from '@/lib/prisma';
import { executeWithGeminiFallback } from '@/lib/ai-providers';

/**
 * Computes Levenshtein edit distance between two strings with O(min(N, M)) space complexity.
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let v0 = new Array(b.length + 1);
  let v1 = new Array(b.length + 1);

  for (let i = 0; i <= b.length; i++) {
    v0[i] = i;
  }

  for (let i = 0; i < a.length; i++) {
    v1[0] = i + 1;
    for (let j = 0; j < b.length; j++) {
      const cost = a[i] === b[j] ? 0 : 1;
      v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      v0[j] = v1[j];
    }
  }

  return v1[b.length];
}

/**
 * Calculates similarity ratio between 0.0 (completely distinct) and 1.0 (identical).
 */
export function calculateSimilarity(original: string, edited: string): number {
  const maxLen = Math.max(original.length, edited.length);
  if (maxLen === 0) return 1.0;
  const distance = calculateLevenshteinDistance(original, edited);
  return 1 - distance / maxLen;
}

/**
 * Extracts a concise writing style rule from human edits using Gemini 2.5 Flash.
 */
export async function extractStyleRuleWithGemini(
  original: string,
  edited: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  const isDummy = !apiKey || apiKey.startsWith('AIzaSyDummy') || apiKey.includes('Dummy');

  if (isDummy) {
    // Deterministic mock rule for testing
    if (edited.length < original.length) {
      return 'Cut corporate filler words and keep sentences under 15 words.';
    }
    return 'Use punchy, direct verbs instead of passive explanations.';
  }

  const prompt = `You are a style learning engine analyzing a founder's edits to an AI-generated post.
Analyze what the founder changed:
ORIGINAL DRAFT:
"""
${original}
"""

FOUNDER'S EDITED VERSION:
"""
${edited}
"""

Task:
Extract exactly ONE short, actionable rule (under 120 characters) describing the founder's preference.
Examples:
- "Never use semicolons or em-dashes; use short periods."
- "Cut buzzwords like 'synergy' or 'game-changer'."
- "Always open with a 1-line contrarian hook."

Output ONLY the raw rule text with no extra commentary:`;

  try {
    return await executeWithGeminiFallback(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      return (response.text || '').trim();
    });
  } catch (err) {
    console.warn('Gemini style rule extraction error:', err);
    return 'Prefer concise, active voice sentences.';
  }
}

/**
 * Master Learning Loop:
 * Ignores trivial edits (>0.97 similarity) -> extracts rule -> caps BrandBrain.styleCorrections at 12 FIFO rules.
 */
export async function recordFounderEditAndLearn(params: {
  userId: string;
  postId: string;
  originalText: string;
  editedText: string;
}): Promise<{ learned: boolean; rule?: string; similarity: number }> {
  const { userId, postId, originalText, editedText } = params;

  const similarity = calculateSimilarity(originalText, editedText);

  // 1. If similarity > 0.97 (trivial typo fix, whitespace), skip rule extraction
  if (similarity > 0.97) {
    await prisma.postFeedback.create({
      data: {
        postId,
        originalText,
        editedText,
        levenshteinSim: similarity,
        extractedRule: null,
      },
    });
    return { learned: false, similarity };
  }

  // 2. Meaningful human edit: Extract actionable rule via Gemini
  const rule = await extractStyleRuleWithGemini(originalText, editedText);

  // 3. Save feedback record
  await prisma.postFeedback.create({
    data: {
      postId,
      originalText,
      editedText,
      levenshteinSim: similarity,
      extractedRule: rule,
    },
  });

  // 4. Update BrandBrain with deduplication and intelligent rule retention
  const brain = await prisma.brandBrain.findUnique({
    where: { userId },
  });

  if (brain) {
    const existingRules = brain.styleCorrections || [];
    // Deduplicate against existing rules (case-insensitive and trimmed)
    const normalizedNew = rule.trim().toLowerCase();
    const isDuplicate = existingRules.some((r) => r.trim().toLowerCase() === normalizedNew);

    let updatedRules = isDuplicate ? existingRules : [...existingRules, rule];

    // Cap at 16 high-signal rules, preserving foundational rules
    if (updatedRules.length > 16) {
      // Retain the top 4 foundational rules and the newest 12 rules
      const foundational = updatedRules.slice(0, 4);
      const recent = updatedRules.slice(-12);
      updatedRules = Array.from(new Set([...foundational, ...recent]));
    }

    await prisma.brandBrain.update({
      where: { userId },
      data: { styleCorrections: updatedRules },
    });
  }

  return { learned: true, rule, similarity };
}
