import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { executeWithGeminiFallback } from '@/lib/ai-providers';

export interface AuditResult {
  headlineScore: number;
  revisedHeadline: string;
  recommendedPillars: string[];
  toneKeywords: string[];
  contrarianBeliefs: string[];
}

/**
 * 360Brew LinkedIn Profile & Headline Auditor using Gemini 2.5 Flash
 */
export async function auditLinkedInProfileAndHeadline(
  currentHeadline: string,
  targetAudience: string,
  bioSummary?: string
): Promise<AuditResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const isDummy = !apiKey || apiKey.startsWith('AIzaSyDummy') || apiKey.includes('Dummy');

  if (isDummy) {
    return {
      headlineScore: 88,
      revisedHeadline: `Building Autonomous B2B Systems for High-Growth Startups | Founder & Engineer`,
      recommendedPillars: [
        'AI Engineering & Architecture',
        'Founder-Led Growth & Distribution',
        'Bootstrapping to $1M ARR',
      ],
      toneKeywords: ['Direct', 'Pragmatic', 'Contrarian', 'High-Status'],
      contrarianBeliefs: [
        'Premature abstraction is worse than duplicate code.',
        'Distribution is 10x harder than building.',
      ],
    };
  }

  const prompt = `You are an elite B2B Founder Voice and Positioning Strategist.
Audit the following founder's profile and headline:

Current Headline: "${currentHeadline}"
Target Audience: "${targetAudience}"
Bio/Background: "${bioSummary || 'Tech Founder'}"

Perform a 360Brew Audit:
1. Score current headline (1-100) based on specificity, credibility, and clarity.
2. Produce an upgraded high-status LinkedIn headline.
3. Define EXACTLY 3 crisp Content Pillars for their thought leadership.
4. Provide 4 tone keywords.
5. Provide 2 contrarian beliefs.

Return strictly valid JSON:
{
  "headlineScore": 85,
  "revisedHeadline": "...",
  "recommendedPillars": ["Pillar 1", "Pillar 2", "Pillar 3"],
  "toneKeywords": ["...", "...", "...", "..."],
  "contrarianBeliefs": ["...", "..."]
}`;

  try {
    return await executeWithGeminiFallback(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const cleaned = (response.text || '').replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned) as AuditResult;
    });
  } catch (err) {
    console.warn('Gemini 360Brew audit error:', err);
    return {
      headlineScore: 80,
      revisedHeadline: currentHeadline,
      recommendedPillars: ['AI Architecture', 'SaaS Growth', 'Founder Journey'],
      toneKeywords: ['Authentic', 'Pragmatic', 'Direct', 'Bold'],
      contrarianBeliefs: ['Speed beats perfection.'],
    };
  }
}

/**
 * Generates a CSPRNG deep-link pairing code for Telegram bot authentication
 */
export function generateTelegramPairingLink(userId: string): { code: string; deepLink: string } {
  // Generate 16 bytes CSPRNG token (32 hex characters)
  const code = crypto.randomBytes(16).toString('hex');
  const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'GoOnlineBot';
  const deepLink = `https://t.me/${botUsername}?start=${code}`;

  return { code, deepLink };
}

/**
 * Server Action: Completes founder onboarding and upserts BrandBrain
 */
export async function completeFounderOnboarding(params: {
  userId: string;
  headline: string;
  targetAudience: string;
  corePillars: string[];
  toneKeywords: string[];
  contrarianBeliefs: string[];
  founderVoiceTake?: string;
}) {
  const { userId, headline, targetAudience, corePillars, toneKeywords, contrarianBeliefs, founderVoiceTake } = params;

  // 1. Upsert BrandBrain
  const brandBrain = await prisma.brandBrain.upsert({
    where: { userId },
    update: {
      headline,
      targetAudience,
      corePillars: corePillars.slice(0, 3), // Strictly 3 pillars
      toneKeywords,
      contrarianBeliefs,
      founderVoiceTake,
    },
    create: {
      userId,
      headline,
      targetAudience,
      corePillars: corePillars.slice(0, 3),
      toneKeywords,
      contrarianBeliefs,
      founderVoiceTake,
      styleCorrections: [],
    },
  });

  // 2. Generate CSPRNG Telegram pairing code valid for 24 hours
  const { code, deepLink } = generateTelegramPairingLink(userId);
  const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: userId },
    data: {
      telegramPairCode: code,
      telegramPairExpiry: expiry,
    },
  });

  return { brandBrain, telegramDeepLink: deepLink, code };
}
