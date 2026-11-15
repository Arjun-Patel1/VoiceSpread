import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml } from '@/lib/telegram';
import { executeWithGeminiFallback } from '@/lib/ai-providers';

export interface RawScrapedItem {
  source: 'HN' | 'REDDIT' | 'GOOGLE_NEWS';
  sourceUrl: string;
  headline: string;
  summary: string;
}

export interface PillarFilterResult {
  passed: boolean;
  matchedPillar?: string;
  reason?: string;
}

/**
 * 1. Free Scrapers (No paid API keys required)
 */
export async function scrapeHackerNews(): Promise<RawScrapedItem[]> {
  try {
    const res = await fetch(
      'https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>50&hitsPerPage=10',
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.hits || []).map((hit: { title: string; url?: string; objectID: string }) => ({
      source: 'HN',
      sourceUrl: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      headline: hit.title,
      summary: hit.title,
    }));
  } catch (err) {
    console.warn('HN scraper error:', err);
    return [];
  }
}

export async function scrapeReddit(subreddit: string = 'startups'): Promise<RawScrapedItem[]> {
  try {
    const res = await fetch(`https://www.reddit.com/r/${subreddit}/top.json?t=week&limit=10`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) GoOnline/1.0' },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const children = json.data?.children || [];
    return children.map((item: { data: { title: string; permalink: string; selftext?: string } }) => ({
      source: 'REDDIT',
      sourceUrl: `https://reddit.com${item.data.permalink}`,
      headline: item.data.title,
      summary: (item.data.selftext || item.data.title).slice(0, 300),
    }));
  } catch (err) {
    console.warn('Reddit scraper error:', err);
    return [];
  }
}

/**
 * 2. Deep Article Extraction via free Jina Reader (r.jina.ai)
 */
export async function fetchFullArticleViaJina(url: string): Promise<string> {
  try {
    const res = await fetch(`https://r.jina.ai/${url}`, {
      headers: { 'User-Agent': 'Go-Online-Agent' },
    });
    if (!res.ok) return '';
    const text = await res.text();
    return text.slice(0, 4000); // Top 4000 chars for LLM context
  } catch (err) {
    console.warn('Jina reader error:', err);
    return '';
  }
}

/**
 * 3. Gemini 2.5 Flash Brand Safety & 360Brew Pillar Alignment Filter
 */
export async function filterAndClassifyWithGemini(
  item: RawScrapedItem,
  corePillars: string[]
): Promise<PillarFilterResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const isDummy = !apiKey || apiKey.startsWith('AIzaSyDummy') || apiKey.includes('Dummy');

  if (isDummy) {
    // Deterministic simulation for QA testing
    const pillar = corePillars[0] || 'Engineering Architecture & AI';
    const isControversial = /politics|scandal|war|election/i.test(item.headline);
    if (isControversial) {
      return { passed: false, reason: 'Brand safety trigger: controversial or PR risk topic.' };
    }
    return { passed: true, matchedPillar: pillar };
  }

  // Fast pre-filter for brand safety triggers (saves LLM quota & latency)
  const isControversial = /politics|scandal|warfare|war|election|congress|bipartisan/i.test(item.headline);
  if (isControversial) {
    return { passed: false, reason: 'Brand safety trigger: controversial or PR risk topic.' };
  }

  const prompt = `You are a strict brand safety and content alignment auditor for a B2B startup founder.
Core Content Pillars:
${corePillars.map((p, idx) => `${idx + 1}. ${p}`).join('\n')}

Article Headline: "${item.headline}"
Summary: "${item.summary}"

Rules:
1. REJECT if it mentions partisan politics, warfare, celebrity gossip, or PR danger.
2. REJECT if it does NOT strongly align with at least one Core Pillar.
3. If valid, match it to the single best pillar.

Output valid JSON only:
{"passed": true|false, "matchedPillar": "name of pillar or null", "reason": "concise explanation"}`;

  try {
    return await executeWithGeminiFallback(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      const cleaned = (response.text || '').replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned) as PillarFilterResult;
    });
  } catch (err) {
    console.warn('Gemini filter error (falling back to domain/pillar keyword matcher):', err);
    // Resilient fallback when external AI providers are throttled/exhausted:
    // Match against content pillars using keyword similarity & tech domain synonyms
    const combinedContent = `${item.headline} ${item.summary}`.toLowerCase();
    
    // Domain synonyms mapping to common founder pillars
    const techEngineeringKeywords = ['postgres', 'postgresql', 'queue', 'queues', 'sql', 'redis', 'architecture', 'engineering', 'ai', 'database', 'backend', 'api', 'distributed'];
    const salesKeywords = ['b2b', 'sales', 'gtm', 'pricing', 'retention', 'churn', 'customers', 'pipeline'];
    const bootstrapKeywords = ['bootstrap', 'bootstrapping', 'revenue', 'arr', 'mrr', 'profit', 'founder', 'lean'];

    let matched = corePillars.find((p) => {
      const pLower = p.toLowerCase();
      if ((pLower.includes('engineering') || pLower.includes('architecture') || pLower.includes('ai') || pLower.includes('tech')) &&
          techEngineeringKeywords.some((kw) => combinedContent.includes(kw))) {
        return true;
      }
      if ((pLower.includes('sales') || pLower.includes('growth')) &&
          salesKeywords.some((kw) => combinedContent.includes(kw))) {
        return true;
      }
      if ((pLower.includes('bootstrap') || pLower.includes('startup')) &&
          bootstrapKeywords.some((kw) => combinedContent.includes(kw))) {
        return true;
      }

      const keywords = pLower.split(/[\s&,/]+/).filter((w) => w.length > 2);
      return keywords.some((kw) => combinedContent.includes(kw));
    });

    if (matched) {
      return { passed: true, matchedPillar: matched, reason: 'Matched via pillar keyword fallback heuristic.' };
    }
    return { passed: false, reason: 'No matching pillar found during fallback classification.' };
  }
}

/**
 * 4. Master Weekly Research Orchestrator:
 * Harvester -> Filter -> Top 3 -> Jina Reader -> Sends Telegram Voice Bridge Prompt
 */
export async function runWeeklyResearchPipeline(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { brandBrain: true },
  });

  if (!user || !user.telegramChatId || !user.brandBrain) {
    throw new Error('User not found or missing Telegram pairing / BrandBrain setup');
  }

  const corePillars = user.brandBrain.corePillars;
  const rawItems = await scrapeHackerNews();
  const validItems: Array<{ item: RawScrapedItem; matchedPillar: string }> = [];

  // Pre-filter items to avoid sending 10 back-to-back LLM calls to Gemini
  const prioritizedItems = rawItems.filter((it) => {
    const text = `${it.headline} ${it.summary}`.toLowerCase();
    const isControversial = /politics|scandal|warfare|war|election/i.test(text);
    return !isControversial;
  });

  for (const item of prioritizedItems) {
    const filter = await filterAndClassifyWithGemini(item, corePillars);
    if (filter.passed && filter.matchedPillar) {
      validItems.push({ item, matchedPillar: filter.matchedPillar });
      if (validItems.length >= 3) break; // Limit to top 3 winners
    }
  }

  let createdCount = 0;
  for (const { item, matchedPillar } of validItems) {
    const fullContent = await fetchFullArticleViaJina(item.sourceUrl);
    const summary = fullContent.slice(0, 250) || item.summary;

    const trend = await prisma.trendItem.create({
      data: {
        userId: user.id,
        source: item.source,
        sourceUrl: item.sourceUrl,
        headline: item.headline,
        summary,
        matchedPillar,
        voicePrompt: `What is your contrarian take on: "${item.headline}"? Reply with a 15-30s voice note.`,
      },
    });

    // Send Telegram Voice Bridge Prompt
    const tgText = `🔥 <b>Trending Opportunity in ${escapeHtml(matchedPillar)}</b>\n\n` +
      `<b>${escapeHtml(item.headline)}</b>\n` +
      `<i>${escapeHtml(summary)}</i>\n\n` +
      `🎙️ <b>Reply directly with a 15-second voice note</b> with your take or contrarian view. Go-Online will ghostwrite your 3-archetype LinkedIn post & carousel automatically.`;

    await tgApi('sendMessage', {
      chat_id: user.telegramChatId.toString(),
      text: tgText,
      parse_mode: 'HTML',
    });

    createdCount++;
  }

  return createdCount;
}
