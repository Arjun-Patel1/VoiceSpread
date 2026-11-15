/**
 * Pexels Free Commercial Stock Image Integration
 *
 * Provides commercial-safe, high-res portrait stock photos for editorial Satori covers.
 * 100% free commercial license, no forced attribution, 200 requests/hour limit.
 *
 * Defensive Architecture:
 * - Pre-fetches image buffer into a base64 Data URI to prevent Resvg network hangs.
 * - 3.5s strict AbortSignal timeout.
 * - Graceful fallback to null if PEXELS_API_KEY is missing or if fetch times out.
 */

export interface StockImageResult {
  dataUri: string;
  originalUrl: string;
  photographer: string;
  photographerUrl: string;
  query: string;
}

/**
 * Deterministically derives 1-2 clean B2B keywords from founder post content or topic
 */
export function extractStockSearchQuery(text: string): string {
  const lower = text.toLowerCase();

  if (lower.includes('database') || lower.includes('postgres') || lower.includes('redis') || lower.includes('server') || lower.includes('infrastructure')) {
    return 'data center servers';
  }
  if (lower.includes('code') || lower.includes('developer') || lower.includes('engineering') || lower.includes('software') || lower.includes('architecture')) {
    return 'modern workspace computer';
  }
  if (lower.includes('sales') || lower.includes('customer') || lower.includes('meeting') || lower.includes('client') || lower.includes('pitch')) {
    return 'modern business office';
  }
  if (lower.includes('ai') || lower.includes('llm') || lower.includes('model') || lower.includes('neural') || lower.includes('algorithm')) {
    return 'futuristic tech abstract';
  }
  if (lower.includes('burnout') || lower.includes('failure') || lower.includes('journey') || lower.includes('story') || lower.includes('founder')) {
    return 'minimal coffee notebook';
  }
  if (lower.includes('growth') || lower.includes('mrr') || lower.includes('revenue') || lower.includes('pricing') || lower.includes('metrics')) {
    return 'minimalist modern architecture';
  }

  // Default elegant B2B editorial query
  return 'minimal modern office';
}

/**
 * Fetches a commercial-use portrait stock photo from Pexels and returns a base64 Data URI
 */
export async function getStockBackground(keywordOrTopic: string): Promise<StockImageResult | null> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    // Missing key is expected in standard/offline mode; gracefully fallback to color themes
    return null;
  }

  const query = extractStockSearchQuery(keywordOrTopic);

  try {
    const searchUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=portrait`;
    const res = await fetch(searchUrl, {
      headers: {
        Authorization: apiKey,
      },
      signal: AbortSignal.timeout(3500),
    });

    if (!res.ok) {
      console.warn(`[Pexels Stock] HTTP ${res.status} returned for query "${query}"`);
      return null;
    }

    const data = await res.json();
    const photo = data.photos?.[0];
    if (!photo || !photo.src) {
      return null;
    }

    // Use large portrait resolution (ideal for 1080x1350)
    const imageUrl = photo.src.large || photo.src.portrait || photo.src.original;
    if (!imageUrl) return null;

    // Pre-fetch image buffer and convert to base64 Data URI so Resvg compiles synchronously
    const imgRes = await fetch(imageUrl, {
      signal: AbortSignal.timeout(3500),
    });

    if (!imgRes.ok) return null;

    const arrayBuffer = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
    const dataUri = `data:${contentType};base64,${base64}`;

    return {
      dataUri,
      originalUrl: imageUrl,
      photographer: photo.photographer || 'Pexels Contributor',
      photographerUrl: photo.photographer_url || 'https://www.pexels.com',
      query,
    };
  } catch (err: unknown) {
    // Timeout or network error; gracefully return null
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[Pexels Stock] Fetch failed (${msg}), falling back to Satori theme`);
    return null;
  }
}

