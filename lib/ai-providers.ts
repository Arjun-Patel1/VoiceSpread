import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';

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
 * Executes a function using Groq OpenAI SDK, automatically falling back to the next key if rate limited or expired.
 */
export async function executeWithGroqFallback<T>(
  action: (client: OpenAI, apiKey: string) => Promise<T>
): Promise<T> {
  const keys = getGroqApiKeys();
  let lastError: unknown;

  for (const apiKey of keys) {
    try {
      const client = new OpenAI({
        apiKey,
        baseURL: 'https://api.groq.com/openai/v1',
      });
      return await action(client, apiKey);
    } catch (err: unknown) {
      console.warn(`[AI Providers] Groq key (${apiKey.slice(0, 10)}...) error, trying next key...`, err);
      lastError = err;
    }
  }

  throw new Error(`All Groq API keys failed. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

/**
 * Executes a function using Google Gemini SDK, automatically falling back to the next key if exhausted.
 */
export async function executeWithGeminiFallback<T>(
  action: (ai: GoogleGenAI, apiKey: string) => Promise<T>
): Promise<T> {
  const keys = getGeminiApiKeys();
  let lastError: unknown;

  for (const apiKey of keys) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      return await action(ai, apiKey);
    } catch (err: unknown) {
      console.warn(`[AI Providers] Gemini key (${apiKey.slice(0, 10)}...) error, trying next key...`, err);
      lastError = err;
    }
  }

  throw new Error(`All Gemini API keys failed. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}
