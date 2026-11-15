import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';

interface KeyState {
  cooldownUntil: number;
}

const keyHealthMap = new Map<string, KeyState>();
const COOLDOWN_MS = 60 * 1000; // 1 minute cooldown on failure/rate-limit

function isKeyAvailable(apiKey: string): boolean {
  const state = keyHealthMap.get(apiKey);
  if (!state) return true;
  if (Date.now() > state.cooldownUntil) {
    keyHealthMap.delete(apiKey);
    return true;
  }
  return false;
}

function markKeyFailed(apiKey: string) {
  keyHealthMap.set(apiKey, { cooldownUntil: Date.now() + COOLDOWN_MS });
}

function markKeyHealthy(apiKey: string) {
  keyHealthMap.delete(apiKey);
}

// Global provider pacing to avoid concurrent bursts exceeding free/starter tier limits
// Groq free tier: ~30 RPM. Safe rate: 1 request every 1.5s
// Gemini free tier: ~5-15 RPM. Safe rate: 1 request every 3.0s
const GROQ_MIN_INTERVAL_MS = 1200;
const GEMINI_MIN_INTERVAL_MS = 2500;

let lastGroqRequestTime = 0;
let lastGeminiRequestTime = 0;

async function throttleProvider(provider: 'groq' | 'gemini'): Promise<void> {
  const minInterval = provider === 'groq' ? GROQ_MIN_INTERVAL_MS : GEMINI_MIN_INTERVAL_MS;
  const now = Date.now();
  const lastTime = provider === 'groq' ? lastGroqRequestTime : lastGeminiRequestTime;
  const diff = now - lastTime;

  if (diff < minInterval) {
    const waitTime = minInterval - diff;
    await new Promise((resolve) => setTimeout(resolve, waitTime));
  }

  if (provider === 'groq') {
    lastGroqRequestTime = Date.now();
  } else {
    lastGeminiRequestTime = Date.now();
  }
}

/**
 * Returns an array of configured Groq API keys with rotation/fallback
 */
export function getGroqApiKeys(): string[] {
  const multiKeys = process.env.GROQ_API_KEYS;
  if (multiKeys) {
    return multiKeys.split(',').map((k) => k.trim()).filter(Boolean);
  }
  const single = process.env.GROQ_API_KEY;
  return single ? [single.trim()] : [];
}

/**
 * Returns an array of configured Gemini API keys with rotation/fallback
 */
export function getGeminiApiKeys(): string[] {
  const multiKeys = process.env.GEMINI_API_KEYS;
  if (multiKeys) {
    return multiKeys.split(',').map((k) => k.trim()).filter(Boolean);
  }
  const single = process.env.GEMINI_API_KEY;
  return single ? [single.trim()] : [];
}

/**
 * Executes a function using Groq OpenAI SDK with intelligent key health tracking,
 * client-side pacing to prevent bursts, and exponential backoff retry.
 */
export async function executeWithGroqFallback<T>(
  action: (client: OpenAI, apiKey: string) => Promise<T>
): Promise<T> {
  const allKeys = getGroqApiKeys();
  if (allKeys.length === 0) {
    throw new Error('No Groq API keys configured.');
  }

  // Prioritize keys not currently in cooldown
  const availableKeys = allKeys.filter(isKeyAvailable);
  const prioritizedKeys = availableKeys.length > 0 ? availableKeys : allKeys;

  let lastError: unknown;

  for (const apiKey of prioritizedKeys) {
    // Attempt with up to 2 retries per key for transient 429s with exponential jitter
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await throttleProvider('groq');
        const client = new OpenAI({
          apiKey,
          baseURL: 'https://api.groq.com/openai/v1',
        });
        const result = await action(client, apiKey);
        markKeyHealthy(apiKey);
        return result;
      } catch (err: unknown) {
        lastError = err;
        const errMsg = err instanceof Error ? err.message : String(err);
        const isDailyExhausted = errMsg.includes('TPD') || errMsg.includes('tokens per day') || errMsg.includes('exceeded your current quota');
        const isRateLimited = errMsg.includes('429') || errMsg.includes('rate limit') || errMsg.includes('RESOURCE_EXHAUSTED');

        if (isDailyExhausted) {
          console.warn(`[AI Providers] Groq key (${apiKey.slice(0, 10)}...) exhausted daily token limit (TPD). Marking cooldown and failing over immediately.`);
          markKeyFailed(apiKey);
          break; // Skip retry and attempt next key or Gemini fallback immediately
        }

        if (isRateLimited && attempt === 0) {
          // Brief exponential backoff with jitter before giving up on this key
          const backoff = 1000 + Math.floor(Math.random() * 500);
          console.warn(`[AI Providers] Groq key (${apiKey.slice(0, 10)}...) hit 429, backing off ${backoff}ms...`);
          await new Promise((r) => setTimeout(r, backoff));
          continue;
        }

        markKeyFailed(apiKey);
        console.warn(`[AI Providers] Groq key (${apiKey.slice(0, 10)}...) throttled/failed, marking cooldown and trying next key...`, err);
        break; // Move to next key
      }
    }
  }

  throw new Error(`All Groq API keys failed. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

/**
 * Executes a function using Google Gemini SDK with intelligent key health tracking,
 * client-side pacing to prevent bursts, and exponential backoff retry.
 */
export async function executeWithGeminiFallback<T>(
  action: (ai: GoogleGenAI, apiKey: string) => Promise<T>
): Promise<T> {
  const allKeys = getGeminiApiKeys();
  if (allKeys.length === 0) {
    throw new Error('No Gemini API keys configured.');
  }

  // Prioritize keys not currently in cooldown
  const availableKeys = allKeys.filter(isKeyAvailable);
  const prioritizedKeys = availableKeys.length > 0 ? availableKeys : allKeys;

  let lastError: unknown;

  for (const apiKey of prioritizedKeys) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await throttleProvider('gemini');
        const ai = new GoogleGenAI({ apiKey });
        const result = await action(ai, apiKey);
        markKeyHealthy(apiKey);
        return result;
      } catch (err: unknown) {
        lastError = err;
        const errMsg = err instanceof Error ? err.message : String(err);
        const errStatus = (err as any)?.status || (err as any)?.code;
        const isTransient =
          errMsg.includes('429') ||
          errMsg.includes('quota') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('503') ||
          errStatus === 503 ||
          errStatus === 429 ||
          errMsg.toLowerCase().includes('unavailable') ||
          errMsg.toLowerCase().includes('overloaded') ||
          errMsg.toLowerCase().includes('internal');

        if (isTransient && attempt < 2) {
          const backoff = (attempt + 1) * 2000 + Math.floor(Math.random() * 1000);
          console.warn(`[AI Providers] Gemini key (${apiKey.slice(0, 10)}...) hit transient (${errStatus || 'error'}), backing off ${backoff}ms (attempt ${attempt + 1}/3)...`);
          await new Promise((r) => setTimeout(r, backoff));
          continue;
        }

        markKeyFailed(apiKey);
        console.warn(`[AI Providers] Gemini key (${apiKey.slice(0, 10)}...) throttled/failed, marking cooldown and trying next key...`);
        break; // Move to next key
      }
    }
  }

  throw new Error(`All Gemini API keys failed. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}
