/**
 * Deterministic X (Twitter) Text & Weighted Character Validator
 * Implements the official Twitter text weighting rules:
 * - Any URL (http://... or https://...) counts as exactly 23 characters (t.co length).
 * - Standard ASCII / Latin characters (<= 0x00FF) count as 1 character.
 * - Multi-byte Emojis, surrogate pairs, and CJK characters count as 2 characters.
 * - Strict maximum: 280 weighted characters.
 */

export interface XValidationResult {
  weightedLength: number;
  isValid: boolean;
  remaining: number;
  urlCount: number;
  flaws: string[];
}

export function parseTweetWeightedLength(input: string | any): XValidationResult {
  let text = '';
  if (typeof input === 'string') {
    text = input;
  } else if (input && typeof input === 'object' && typeof input.content === 'string') {
    text = input.content;
  } else if (input !== null && input !== undefined) {
    text = String(input);
  }

  if (!text) {
    return {
      weightedLength: 0,
      isValid: true,
      remaining: 280,
      urlCount: 0,
      flaws: [],
    };
  }

  const flaws: string[] = [];
  const urlRegex = /https?:\/\/[^\s]+/gi;
  const urlMatches = text.match(urlRegex) || [];
  const textWithoutUrls = text.replace(urlRegex, '');

  // Fixed 23 characters per URL in X recommendation/t.co pipeline
  let weightedLength = urlMatches.length * 23;

  for (const char of textWithoutUrls) {
    const codePoint = char.codePointAt(0) || 0;
    if (codePoint <= 0x00ff) {
      weightedLength += 1;
    } else {
      weightedLength += 2; // Emojis, CJK, special symbols
    }
  }

  const isValid = weightedLength <= 280;

  if (weightedLength > 280) {
    flaws.push(`Exceeds 280 weighted character limit (Current: ${weightedLength})`);
  }

  // Detect unformatted brackets or placeholder tokens
  if (/\{\{[^}]+\}\}|\[(?:NEEDS|INSERT|TODO|XX|COMPANY)[^\]]*\]/i.test(text)) {
    flaws.push('Contains unpopulated placeholder token (e.g. {{...}} or [NEEDS: ...])');
  }

  // Check for hashtag stuffing (>2 hashtags penalizes reach)
  const hashtagMatches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  if (hashtagMatches.length > 2) {
    flaws.push(`Hashtag stuffing detected (${hashtagMatches.length} hashtags). Maximum recommended is 1.`);
  }

  return {
    weightedLength,
    isValid,
    remaining: 280 - weightedLength,
    urlCount: urlMatches.length,
    flaws,
  };
}

/**
 * Safely compresses or truncates a tweet to strictly fit within 280 (or custom max) weighted characters
 * without chopping words or URLs in half.
 */
export function safelyCompressTweet(input: string | any, maxWeightedChars = 280): string {
  let text = '';
  if (typeof input === 'string') {
    text = input;
  } else if (input && typeof input === 'object' && typeof input.content === 'string') {
    text = input.content;
  } else if (input !== null && input !== undefined) {
    text = String(input);
  }

  if (!text) return '';
  const initial = parseTweetWeightedLength(text);
  if (initial.weightedLength <= maxWeightedChars) return text.trim();

  const lines = text.split('\n');
  let result = '';
  const safeTarget = Math.max(20, maxWeightedChars - 4);

  for (const line of lines) {
    const candidate = result ? `${result}\n${line}` : line;
    if (parseTweetWeightedLength(candidate).weightedLength <= safeTarget) {
      result = candidate;
    } else {
      // Line by line word breakdown
      const words = line.split(' ');
      for (const word of words) {
        const candidateWord = result ? `${result} ${word}` : word;
        if (parseTweetWeightedLength(`${candidateWord}...`).weightedLength <= maxWeightedChars) {
          result = candidateWord;
        } else {
          break;
        }
      }
      break;
    }
  }

  return result ? `${result.trim()}...` : text.slice(0, Math.max(20, maxWeightedChars - 10));
}
