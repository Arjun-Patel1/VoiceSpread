import crypto from 'crypto';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { executeWithGeminiFallback } from '@/lib/ai-providers';

export interface AuditResult {
  headlineScore: number;
  revisedHeadline: string;
  companyName?: string;
  tagline?: string;
  extractedIcp?: string;
  recommendedPillars: string[];
  toneKeywords: string[];
  contrarianBeliefs: string[];
  productContext?: string;
  writingDna?: string;
}

export interface AutopilotOnboardingConfig {
  operatingMode: 'VOICE_TAKES' | 'AUTOPILOT';
  approvalMode?: 'HIL' | 'AUTONOMOUS';
  cadence?: 'MON_FRI' | 'MON_WED_FRI' | 'WEEKLY' | 'CUSTOM';
  customDays?: string[];
  scheduleTime?: string;
  publishTime?: string;
  timezone?: string;
  enabled?: boolean;
}

/**
 * Free clean Markdown extractor via Jina Reader with 6s timeout
 */
export async function fetchCleanMarkdown(url?: string): Promise<string> {
  if (!url || !url.trim().startsWith('http')) return '';
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(`https://r.jina.ai/${url.trim()}`, {
      headers: { Accept: 'text/plain' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return '';
    const text = await response.text();
    return text.slice(0, 8000); // Cap at 8k chars (~2k tokens)
  } catch {
    return '';
  }
}

/**
 * 360Brew LinkedIn Profile & Deep BrandBrain Auditor using Gemini 2.5 Flash
 * Supports URL-first extraction with zero cognitive friction.
 */
export async function auditLinkedInProfileAndHeadline(
  currentHeadline?: string,
  targetAudience?: string,
  bioSummary?: string,
  websiteUrl?: string,
  blogUrl?: string,
  pastPostsSample?: string
): Promise<AuditResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const isDummy = !apiKey || apiKey.startsWith('AIzaSyDummy') || apiKey.includes('Dummy');

  if (isDummy) {
    let companyName = 'VoiceSpread';
    if (websiteUrl) {
      try {
        const u = new URL(websiteUrl);
        companyName = u.hostname.replace('www.', '').split('.')[0];
        companyName = companyName.charAt(0).toUpperCase() + companyName.slice(1);
      } catch {
        // Fallback
      }
    }
    return {
      headlineScore: 88,
      companyName,
      tagline: 'Autonomous Founder Voice-to-LinkedIn Engine',
      extractedIcp: 'Series A B2B SaaS Founders, CTOs & Engineering Leaders',
      revisedHeadline: `Building Autonomous B2B Systems for High-Growth Startups | Founder & Engineer at ${companyName}`,
      recommendedPillars: [
        'AI Engineering & Architecture',
        'Founder-Led Growth & Distribution',
        'Bootstrapping to $1M ARR',
      ],
      toneKeywords: ['Direct', 'Pragmatic', 'Contrarian', 'High-Status'],
      contrarianBeliefs: [
        'Premature abstraction is worse than duplicate code.',
        'Distribution is 10x harder than building.',
        'Micro-tools convert 5x better than paid ads.',
      ],
      productContext: `${companyName} is an autonomous voice-to-LinkedIn ghostwriting engine for B2B executives that turns 30-second voice notes into anti-slop posts and 5-slide PDF carousels.`,
      writingDna: 'Short 1-line opening hooks, concrete engineering tradeoffs, and 1-3-1 cadence.',
    };
  }

  // 1. Scrape Website & Blog in parallel via free Jina Reader
  const [websiteMarkdown, blogMarkdown] = await Promise.all([
    fetchCleanMarkdown(websiteUrl),
    fetchCleanMarkdown(blogUrl),
  ]);

  let guessedCompany = 'Tech Startup';
  if (websiteUrl) {
    try {
      const u = new URL(websiteUrl);
      guessedCompany = u.hostname.replace('www.', '').split('.')[0];
      guessedCompany = guessedCompany.charAt(0).toUpperCase() + guessedCompany.slice(1);
    } catch {
      // Fallback
    }
  }

  const prompt = `You are an elite B2B Founder Voice and Positioning Ghostwriter.
Audit this founder's profile, company website, blog, and writing samples to build their permanent BrandBrain profile.

FOUNDER INPUTS:
- Current Headline: "${currentHeadline || 'Not provided yet'}"
- Target Audience (ICP): "${targetAudience || 'Not provided yet'}"
- Bio/Background: "${bioSummary || 'Tech Founder'}"
- Target Company Website: "${websiteUrl || 'None'}"

COMPANY WEBSITE (EXTRACTED VIA JINA READER):
${websiteMarkdown ? websiteMarkdown.slice(0, 3500) : 'None provided'}

COMPANY BLOG / TECH DOCS:
${blogMarkdown ? blogMarkdown.slice(0, 2500) : 'None provided'}

PAST POSTS / GOLDEN SAMPLE:
${pastPostsSample || 'None provided'}

Perform an in-depth 360Brew Audit:
1. Infer or refine the "companyName" (e.g. "${guessedCompany}") and a crisp 3-6 word "tagline".
2. Infer or refine "extractedIcp" (e.g. "Series A Founders, VP of Eng, CTOs").
3. Score current headline (1-100) based on specificity, credibility, and clarity.
4. Produce an upgraded high-status LinkedIn headline with ICP hooks.
5. Define EXACTLY 3 crisp Content Pillars (short, 2-4 words each, e.g. "Architecture & Scale", "Founder-Led Growth").
6. Provide 4 tone keywords.
7. Provide 3 sharp contrarian beliefs as pills (e.g. "Micro-tools > Paid Ads", "Zero-friction sandbox > Free trial").
8. Provide "productContext": 3-4 dense sentences explaining what the company builds, the technical mechanism, and the exact customer pain point it solves.
9. Provide "writingDna": 3 bullet points analyzing their sentence rhythm, hook habits, and authentic phrasing patterns.

Return STRICTLY valid JSON without markdown fences:
{
  "headlineScore": 88,
  "companyName": "${guessedCompany}",
  "tagline": "...",
  "extractedIcp": "...",
  "revisedHeadline": "...",
  "recommendedPillars": ["Pillar 1", "Pillar 2", "Pillar 3"],
  "toneKeywords": ["Direct", "Pragmatic", "High-Conviction", "Technical"],
  "contrarianBeliefs": ["Belief 1", "Belief 2", "Belief 3"],
  "productContext": "...",
  "writingDna": "..."
}`;

  try {
    return await executeWithGeminiFallback(async (ai) => {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      const cleaned = (response.text || '').replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned) as AuditResult;
      if (Array.isArray(parsed.recommendedPillars)) {
        parsed.recommendedPillars = parsed.recommendedPillars.slice(0, 3);
      }
      return parsed;
    });
  } catch (err) {
    console.warn('Gemini 360Brew audit error:', err);
    return {
      headlineScore: 82,
      companyName: guessedCompany,
      tagline: 'Autonomous Founder Thought Leadership',
      extractedIcp: targetAudience || 'B2B Tech Leaders & Engineering Founders',
      revisedHeadline: currentHeadline || `Building High-Status B2B Distribution Systems | Founder at ${guessedCompany}`,
      recommendedPillars: ['AI Architecture & Systems', 'Founder-Led Growth', 'Bootstrapping to $1M ARR'],
      toneKeywords: ['Authentic', 'Pragmatic', 'Direct', 'Bold'],
      contrarianBeliefs: [
        'Speed beats perfection.',
        'Zero-signup sandboxes beat 14-day free trials.',
        'High-utility micro-tools convert 5x better than paid ads.',
      ],
      productContext: `${guessedCompany} builds high-velocity software solutions for modern engineering and product teams.`,
      writingDna: 'Direct founder perspective with pragmatic lessons and 1-3-1 cadence.',
    };
  }
}

/**
 * Generates a CSPRNG deep-link pairing code for Telegram bot authentication
 */
export function generateTelegramPairingLink(userId: string): { code: string; deepLink: string } {
  // Generate 16 bytes CSPRNG token (32 hex characters)
  const code = crypto.randomBytes(16).toString('hex');
  const botUsername = (process.env.TELEGRAM_BOT_USERNAME || 'Vokvelo_bot').replace(/^@/, '');
  const deepLink = `https://t.me/${botUsername}?start=${code}`;

  return { code, deepLink };
}

/**
 * Generates an SVG QR Code string for sharp, high-contrast mobile scanning
 */
export async function generateQrCodeSvg(text: string): Promise<string> {
  try {
    return await QRCode.toString(text, {
      type: 'svg',
      margin: 1,
      color: {
        dark: '#020617',
        light: '#ffffff',
      },
    });
  } catch (err) {
    console.error('Failed to generate QR Code SVG:', err);
    return '';
  }
}

/**
 * Server Action: Completes founder onboarding and upserts BrandBrain with deep context
 */
export async function completeFounderOnboarding(params: {
  userId: string;
  headline: string;
  targetAudience: string;
  corePillars: string[];
  toneKeywords: string[];
  contrarianBeliefs: string[];
  founderVoiceTake?: string;
  websiteUrl?: string;
  blogUrl?: string;
  productContext?: string;
  writingDna?: string;
  goldenSamples?: string[];
  companyLogoUrl?: string;
  logoPlacement?: 'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE';
  targetCountry?: string;
  festiveHolidays?: Array<{ id: string; name: string; date: string; region: string; enabled: boolean; promptHint?: string }>;
  autopilotConfig?: AutopilotOnboardingConfig;
}) {
  const {
    userId,
    headline,
    targetAudience,
    corePillars,
    toneKeywords,
    contrarianBeliefs,
    founderVoiceTake,
    websiteUrl,
    blogUrl,
    productContext,
    writingDna,
    goldenSamples,
    companyLogoUrl,
    logoPlacement = 'TOP_LEFT',
    targetCountry = 'GLOBAL',
    festiveHolidays = [],
    autopilotConfig,
  } = params;

  // 1. Upsert BrandBrain with Deep Context & Cultural Configuration
  let brandBrain;
  try {
    brandBrain = await prisma.brandBrain.upsert({
      where: { userId },
      update: {
        headline,
        targetAudience,
        corePillars: corePillars.slice(0, 5), // Up to 5 pillars
        toneKeywords,
        contrarianBeliefs,
        founderVoiceTake,
        ...(websiteUrl ? { websiteUrl } : {}),
        ...(blogUrl ? { blogUrl } : {}),
        ...(productContext ? { productContext } : {}),
        ...(writingDna ? { writingDna } : {}),
        ...(goldenSamples ? { goldenSamples } : {}),
        ...(companyLogoUrl ? { companyLogoUrl } : {}),
        ...(logoPlacement ? { logoPlacement } : {}),
        targetCountry,
        festiveHolidays,
      } as any,
      create: {
        userId,
        headline,
        targetAudience,
        corePillars: corePillars.slice(0, 5),
        toneKeywords,
        contrarianBeliefs,
        founderVoiceTake,
        websiteUrl: websiteUrl || null,
        blogUrl: blogUrl || null,
        productContext: productContext || null,
        writingDna: writingDna || null,
        goldenSamples: goldenSamples || [],
        styleCorrections: [],
        companyLogoUrl: companyLogoUrl || null,
        logoPlacement: logoPlacement || 'TOP_LEFT',
        targetCountry,
        festiveHolidays,
      } as any,
    });
  } catch (err: any) {
    if (err.message?.includes('Unknown argument')) {
      const existing = await prisma.brandBrain.findUnique({ where: { userId } });
      const goldenSamplesArray = goldenSamples || [];
      if (existing) {
        await prisma.$executeRawUnsafe(
          `UPDATE "BrandBrain" 
           SET "headline" = $1, "targetAudience" = $2, "corePillars" = $3, "toneKeywords" = $4, "contrarianBeliefs" = $5,
               "websiteUrl" = $6, "blogUrl" = $7, "productContext" = $8, "writingDna" = $9, "goldenSamples" = $10,
               "companyLogoUrl" = $11, "logoPlacement" = $12, "updatedAt" = NOW()
           WHERE "userId" = $13`,
          headline,
          targetAudience,
          corePillars.slice(0, 5),
          toneKeywords,
          contrarianBeliefs,
          websiteUrl || null,
          blogUrl || null,
          productContext || null,
          writingDna || null,
          goldenSamplesArray,
          companyLogoUrl || null,
          logoPlacement || 'TOP_LEFT',
          userId
        );
      } else {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "BrandBrain" ("id", "userId", "headline", "targetAudience", "corePillars", "toneKeywords", "contrarianBeliefs", "websiteUrl", "blogUrl", "productContext", "writingDna", "goldenSamples", "styleCorrections", "companyLogoUrl", "logoPlacement", "createdAt", "updatedAt")
           VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, ARRAY[]::text[], $12, $13, NOW(), NOW())`,
          userId,
          headline,
          targetAudience,
          corePillars.slice(0, 5),
          toneKeywords,
          contrarianBeliefs,
          websiteUrl || null,
          blogUrl || null,
          productContext || null,
          writingDna || null,
          goldenSamplesArray,
          companyLogoUrl || null,
          logoPlacement || 'TOP_LEFT'
        );
      }
      brandBrain = await prisma.brandBrain.findUnique({ where: { userId } });
    } else {
      throw err;
    }
  }

  // 2. Sync Selected Festive Celebrations to BrandMilestone table
  if (Array.isArray(festiveHolidays) && festiveHolidays.length > 0) {
    for (const holiday of festiveHolidays) {
      if (holiday.name && holiday.date) {
        try {
          const parsedDate = new Date(holiday.date);
          if (!isNaN(parsedDate.getTime())) {
            const existing = await prisma.brandMilestone.findFirst({
              where: { userId, title: holiday.name, eventType: 'FESTIVE' },
            });
            if (existing) {
              await prisma.brandMilestone.update({
                where: { id: existing.id },
                data: {
                  date: parsedDate,
                  postPrompt: holiday.promptHint || null,
                  isActive: holiday.enabled ?? true,
                },
              });
            } else if (holiday.enabled) {
              await prisma.brandMilestone.create({
                data: {
                  userId,
                  title: holiday.name,
                  eventType: 'FESTIVE',
                  date: parsedDate,
                  postPrompt: holiday.promptHint || null,
                  description: `Cultural & Festive celebration for ${targetCountry}`,
                  isActive: true,
                },
              });
            }
          }
        } catch (mErr) {
          console.error('[Onboarding] Error syncing milestone:', mErr);
        }
      }
    }
  }

  // 3. Generate CSPRNG Telegram pairing code valid for 24 hours + QR Code SVG
  const { code, deepLink } = generateTelegramPairingLink(userId);
  const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const qrCodeSvg = await generateQrCodeSvg(deepLink);

  await prisma.user.update({
    where: { id: userId },
    data: {
      telegramPairCode: code,
      telegramPairExpiry: expiry,
      ...(companyLogoUrl ? { companyLogoUrl } : {}),
      ...(logoPlacement ? { logoPlacement } : {}),
      targetCountry,
      festiveHolidays,
      ...(autopilotConfig ? { autopilotConfig: autopilotConfig as any } : {}),
    } as any,
  });

  return { brandBrain, telegramDeepLink: deepLink, code, qrCodeSvg };
}
