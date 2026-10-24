import { describe, it, expect } from 'vitest';
import { generateThreeArchetypesAndCarousel } from '@/lib/agents/writer';
import { filterAndClassifyWithGemini } from '@/lib/agents/researcher';

describe('Writer & Researcher Agents QA', () => {
  it('should filter controversial news and pass on-brand tech articles', async () => {
    const pillars = ['Engineering Architecture & AI', 'B2B Sales', 'Bootstrapping'];

    const safeTechArticle = {
      source: 'HN' as const,
      sourceUrl: 'https://news.ycombinator.com/item?id=123',
      headline: 'Building Distributed Queues with PostgreSQL and pg-boss',
      summary: 'Why Postgres handles 90% of queueing workloads without Redis.',
    };

    const controversialArticle = {
      source: 'GOOGLE_NEWS' as const,
      sourceUrl: 'https://news.google.com/test',
      headline: 'Election Scandal and Political Warfare in Congress',
      summary: 'Political debates intensify.',
    };

    const safeRes = await filterAndClassifyWithGemini(safeTechArticle, pillars);
    expect(safeRes.passed).toBe(true);
    expect(safeRes.matchedPillar).toBe('Engineering Architecture & AI');

    const unsafeRes = await filterAndClassifyWithGemini(controversialArticle, pillars);
    expect(unsafeRes.passed).toBe(false);
  });

  it('should generate 3 distinct post archetypes (Contrarian, Story, Playbook) with valid 5-slide carousel data', async () => {
    const output = await generateThreeArchetypesAndCarousel({
      userId: 'test-user-id',
      transcription: 'Premature optimization is the root of startup death.',
      trendHeadline: 'Why Monoliths are Making a Comeback in 2026',
    });

    expect(output.versionA).toContain('counter-intuitive');
    expect(output.versionB).toContain('launch');
    expect(output.versionC).toContain('playbook');
    expect(output.firstCommentText).toBeDefined();

    expect(output.carousel.slides).toHaveLength(5);
    expect(output.carousel.slides[0].slideNumber).toBe(1);
    expect(output.carousel.slides[4].slideNumber).toBe(5);
  });
});
