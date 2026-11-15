import { describe, it, expect } from 'vitest';
import {
  generateThreeArchetypesAndCarousel,
  generateContextualFirstComment,
  synthesizeDistinctArchetypePost,
} from '@/lib/agents/writer';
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
  }, 35000);

  it('should generate 3 distinct post archetypes (Contrarian, Story, Playbook) with valid 5-slide carousel data', async () => {
    const output = await generateThreeArchetypesAndCarousel({
      userId: 'test-user-id',
      transcription: 'Premature optimization is the root of startup death.',
      trendHeadline: 'Why Monoliths are Making a Comeback in 2026',
    });

    expect(output.versionA.length).toBeGreaterThan(30);
    expect(output.versionB.length).toBeGreaterThan(30);
    expect(output.versionC.length).toBeGreaterThan(30);
    expect(output.versionA).not.toEqual(output.versionB);
    expect(output.versionB).not.toEqual(output.versionC);
    expect(output.posts?.length).toBeGreaterThanOrEqual(3);
    expect(output.firstCommentText).toBeDefined();

    expect(output.carousel.slides).toHaveLength(5);
    expect(output.carousel.slides[0].slideNumber).toBe(1);
    expect(output.carousel.slides[4].slideNumber).toBe(5);
  }, 120000);

  it('should generate contextual first comments matching the post domain (not generic architecture)', () => {
    // 1. Content strategy post
    const contentComment = generateContextualFirstComment(
      'Every founder knows they should be posting on LinkedIn. Staring at a blank page for hours is why they quit. Speak for sixty seconds while walking instead.'
    );
    expect(contentComment).not.toContain('map files and architecture');
    expect(contentComment).toContain('voice-prompt-framework');

    // 2. Product onboarding post
    const productComment = generateContextualFirstComment(
      'We just deleted forty percent of our settings page and our onboarding completion rate jumped thirty-five percent overnight.'
    );
    expect(productComment).not.toContain('map files and architecture');
    expect(productComment).toContain('feature-pruning-matrix');

    // 3. Technical code post
    const codeComment = generateContextualFirstComment(
      'Debugging SQL query optimization and Postgres index scans before writing code.'
    );
    expect(codeComment).toContain('architecture-prompt');

    // 4. Pricing & Monetization post
    const pricingComment = generateContextualFirstComment(
      'We killed our 14-day free trial and replaced it with a $49 paid onboarding audit. Churn plunged.'
    );
    expect(pricingComment).toContain('pricing-conversion-matrix');
  });

  it('should synthesize distinct, high-converting posts for each archetype with unique hooks', () => {
    const transcript = 'Deleting features boosted velocity by forty percent.';
    const contrarian = synthesizeDistinctArchetypePost('contrarian', '', transcript);
    const story = synthesizeDistinctArchetypePost('storytelling', '', transcript);
    const playbook = synthesizeDistinctArchetypePost('playbook', '', transcript);

    expect(contrarian).not.toEqual(story);
    expect(story).not.toEqual(playbook);
    expect(contrarian).not.toEqual(playbook);
    expect(story).toContain('At $20k MRR');
    expect(playbook).toContain('exact 3-step playbook');

    // Verify Pricing Domain Aphorism precision (no database middlemen on pricing posts with API bills)
    const pricingTranscript = 'Free-tier abusers rack up hundreds in API bills. We killed our free trial for a $49 fee.';
    const pricingPost = synthesizeDistinctArchetypePost('contrarian', '', pricingTranscript);
    expect(pricingPost).toContain('Friction at checkout');
    expect(pricingPost).not.toContain('database middlemen');
  });
});
