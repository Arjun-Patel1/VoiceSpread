/**
 * In-Memory Token Bucket & Leaky Bucket Rate Limiter
 * Provides zero-dependency rate limiting for Next.js API routes and internal workers.
 */

interface RateLimitRecord {
  tokens: number;
  lastRefill: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

/**
 * Checks whether an incoming key (e.g., client IP or User ID) is allowed under a token bucket rule.
 * 
 * @param key Unique identifier (IP, user ID, or endpoint name)
 * @param capacity Maximum bursts allowed
 * @param refillRateTokensPerSec Rate at which tokens regenerate per second
 * @returns { allowed: boolean, retryAfterSeconds: number, remaining: number }
 */
export function checkRateLimit(
  key: string,
  capacity: number = 20,
  refillRateTokensPerSec: number = 2
): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
  const now = Date.now();
  let record = rateLimitStore.get(key);

  if (!record) {
    record = {
      tokens: capacity - 1,
      lastRefill: now,
    };
    rateLimitStore.set(key, record);
    return { allowed: true, retryAfterSeconds: 0, remaining: capacity - 1 };
  }

  // Refill tokens based on elapsed time
  const elapsedMs = now - record.lastRefill;
  const tokensToAdd = (elapsedMs / 1000) * refillRateTokensPerSec;
  record.tokens = Math.min(capacity, record.tokens + tokensToAdd);
  record.lastRefill = now;

  if (record.tokens >= 1) {
    record.tokens -= 1;
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.floor(record.tokens),
    };
  }

  // Rate limited
  const missingTokens = 1 - record.tokens;
  const retryAfterSeconds = Math.ceil(missingTokens / refillRateTokensPerSec);

  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, retryAfterSeconds),
    remaining: 0,
  };
}

/**
 * Cleanup expired records every 10 minutes to prevent memory leaks
 */
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of rateLimitStore.entries()) {
      if (now - v.lastRefill > 10 * 60 * 1000) {
        rateLimitStore.delete(k);
      }
    }
  }, 10 * 60 * 1000).unref?.();
}
