import { describe, it, expect } from 'vitest';
import {
  calculateLevenshteinDistance,
  calculateSimilarity,
  extractStyleRuleWithGemini,
} from '@/lib/agents/learning-loop';

describe('Learning Loop Agent - Levenshtein & Style Extraction', () => {
  it('should compute exact Levenshtein distance with O(N) space', () => {
    expect(calculateLevenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(calculateLevenshteinDistance('founder', 'founder')).toBe(0);
    expect(calculateLevenshteinDistance('', 'test')).toBe(4);
    expect(calculateLevenshteinDistance('test', '')).toBe(4);
  });

  it('should compute similarity score correctly', () => {
    expect(calculateSimilarity('founder', 'founder')).toBe(1.0);
    expect(calculateSimilarity('abcdef', 'ghijkl')).toBe(0.0);

    // Minor typo fix is >0.97
    const original = 'This is a high quality post with one tiny typo in the sentence.';
    const typoFixed = 'This is a high-quality post with one tiny typo in the sentence.';
    const sim = calculateSimilarity(original, typoFixed);
    expect(sim).toBeGreaterThan(0.97);
  });

  it('should extract a concise style rule on meaningful human edits', async () => {
    const original = 'We leveraged synergistic paradigm shifts to maximize our ROI metrics.';
    const edited = 'We shipped faster and doubled revenue.';

    const rule = await extractStyleRuleWithGemini(original, edited);
    expect(rule).toBeDefined();
    expect(typeof rule).toBe('string');
    expect(rule.length).toBeGreaterThan(5);
  });
});
