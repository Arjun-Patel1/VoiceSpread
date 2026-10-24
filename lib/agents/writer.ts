import { prisma } from '@/lib/prisma';
import { buildSaveMagnetCarousel, CarouselData } from '@/lib/visual-engine';
import { uploadToR2 } from '@/lib/r2';
import { sendUnifiedApprovalToTelegram } from '@/lib/telegram';
import { executeWithGroqFallback } from '@/lib/ai-providers';

export interface WriterOutput {
  versionA: string; // Contrarian Take
  versionB: string; // Vulnerable / Personal Story
  versionC: string; // Actionable Playbook
  firstCommentText: string;
  carousel: CarouselData;
}

/**
 * Claude Sonnet 3-Archetype Post & Carousel Generator
 */
export async function generateThreeArchetypesAndCarousel(params: {
  userId: string;
  transcription: string;
  trendHeadline?: string;
  trendUrl?: string;
}): Promise<WriterOutput> {
  const { userId, transcription, trendHeadline } = params;

  let brandBrain = null;
  try {
    const isDummyDb = process.env.DATABASE_URL?.includes('dummyprojectid') || !process.env.DATABASE_URL;
    if (!isDummyDb) {
      brandBrain = await prisma.brandBrain.findUnique({
        where: { userId },
        include: { user: true },
      });
    }
  } catch (err) {
    // Graceful offline fallback
  }

  const authorName = brandBrain?.user.name || 'Startup Founder';
  const authorHandle = '@' + (brandBrain?.user.email.split('@')[0] || 'founder');
  const styleRules = brandBrain?.styleCorrections?.join('\n- ') || 'No style corrections yet.';
  const contrarians = brandBrain?.contrarianBeliefs?.join(', ') || 'Speed over consensus.';

  const isDummy =
    !process.env.ANTHROPIC_API_KEY ||
    process.env.ANTHROPIC_API_KEY.includes('dummy') ||
    process.env.ANTHROPIC_API_KEY.startsWith('sk-ant-api03-dummy');

  if (isDummy) {
    // High-quality deterministic mock generation for QA testing
    const sampleCarousel: CarouselData = {
      title: trendHeadline || 'Architectural Discipline in High-Growth SaaS',
      authorName,
      authorHandle,
      themeColor: '#0A66C2',
      slides: [
        {
          slideNumber: 1,
          tagline: 'HARD LESSON',
          headline: trendHeadline ? trendHeadline.slice(0, 60) : 'The Illusion of Scalability',
          bodyText: 'Most founders scale before finding product-market fit. Here is the contrarian truth.',
        },
        {
          slideNumber: 2,
          tagline: 'MISTAKE #1',
          headline: 'Over-Engineering Too Early',
          bodyText: transcription.slice(0, 150) || 'Complex microservices slow down feature iteration when speed matters most.',
          bulletPoints: ['Bloated infrastructure costs', 'Delayed feedback loops'],
        },
        {
          slideNumber: 3,
          tagline: 'THE REALITY',
          headline: 'Distribution Beats Technology',
          bodyText: 'Building in a vacuum leads to high burnout and low retention.',
          bulletPoints: ['Talk to 5 customers daily', 'Validate willingness to pay'],
        },
        {
          slideNumber: 4,
          tagline: 'FRAMEWORK',
          headline: 'The Anti-Slop Execution Rule',
          bodyText: 'Ship the simplest system that creates durable user value.',
          bulletPoints: ['Single SQL database', 'Serverless queues', 'Atomic locks'],
        },
        {
          slideNumber: 5,
          tagline: 'ACTIONABLE',
          headline: 'Stop Waiting, Start Shipping',
          bodyText: 'Bookmark this carousel to audit your quarterly technical debt.',
          callToAction: 'Save & Share 📌',
        },
      ],
    };

    return {
      versionA: `Most founders are completely wrong about this:\n\n${transcription || 'Simplicity scales further than premature abstraction.'}\n\nHere are 3 counter-intuitive lessons learned from shipping to 10k users.\n\n#Founders #Startups #Engineering`,
      versionB: `I almost crashed our launch last year by ignoring this one truth:\n\n"${transcription || 'Listen directly to founder feedback without filtering through middle management.'}"\n\nHere is how we turned a near-failure into our highest retention quarter.\n\n#FounderJourney #BuildingInPublic`,
      versionC: `The 5-step playbook we used to automate our founder-led content pipeline:\n\n1. Capture 30-sec raw voice notes on Telegram.\n2. Filter high-signal industry news.\n3. Turn takes into 1080x1350 save-magnet carousels.\n4. Approve with 1 tap.\n5. Auto-publish.\n\nSteal this exact workflow below.\n\n#Productivity #B2B`,
      firstCommentText: '📌 Grab the free Notion architecture checklist here: https://go-online.io/checklist',
      carousel: sampleCarousel,
    };
  }

  // Use Groq LLM with multi-key fallback
  const systemPrompt = `You are a world-class B2B ghostwriter for startup founders.
You turn founder voice notes and industry trends into high-status, anti-slop LinkedIn posts and a 5-slide PDF carousel.

FOUNDER BRAIN:
- Headline: ${brandBrain?.headline || 'Tech Founder'}
- Target Audience: ${brandBrain?.targetAudience || 'B2B Founders & Tech Leaders'}
- Contrarian Beliefs: ${contrarians}
- Style Corrections (Strict rules learned from founder edits):
- ${styleRules}

STRICT INSTRUCTIONS:
Generate valid JSON only matching this schema:
{
  "versionA": "Contrarian Take Post (Hook + punchy body + call-to-action)",
  "versionB": "Personal / Vulnerable Story Post",
  "versionC": "Actionable Step-by-Step Playbook Post",
  "firstCommentText": "Lead magnet link or provocative comment question",
  "carousel": {
    "title": "Title (max 100 chars)",
    "authorName": "${authorName}",
    "authorHandle": "${authorHandle}",
    "themeColor": "#0A66C2",
    "slides": [
      { "slideNumber": 1, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 2, "tagline": "...", "headline": "...", "bodyText": "...", "bulletPoints": ["..."] },
      { "slideNumber": 3, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 4, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 5, "tagline": "...", "headline": "...", "bodyText": "...", "callToAction": "..." }
    ]
  }
}`;

  return await executeWithGroqFallback(async (groq) => {
    const chatCompletion = await groq.chat.completions.create({
      model: process.env.GROQ_WRITER_MODEL || 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Voice Transcription:\n"${transcription}"\n\nAssociated Trend:\n"${trendHeadline || 'None'}"`,
        },
      ],
      temperature: 0.7,
    });

    const responseText = chatCompletion.choices[0]?.message?.content || '{}';
    return JSON.parse(responseText) as WriterOutput;
  });
}

/**
 * Full Pipeline: Generates Drafts -> Renders 5-slide PDF & Cover PNG -> Uploads to R2 -> Sends Telegram Approval Card
 */
export async function runFullDraftAndApprovalPipeline(params: {
  userId: string;
  transcription: string;
  trendId?: string;
  trendHeadline?: string;
}): Promise<string> {
  const { userId, transcription, trendId, trendHeadline } = params;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.telegramChatId) {
    throw new Error('User not found or missing Telegram Chat ID');
  }

  // 1. Generate 3 Archetypes + 5-Slide Carousel
  const output = await generateThreeArchetypesAndCarousel({
    userId,
    transcription,
    trendHeadline,
  });

  // 2. Render Deterministic 1080x1350 PNG Cover & 5-Slide PDF Carousel
  const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(output.carousel);

  // 3. Upload Media to Cloudflare R2
  const timestamp = Date.now();
  const coverKey = `posts/${userId}/${timestamp}_cover.png`;
  const pdfKey = `posts/${userId}/${timestamp}_carousel.pdf`;

  const previewImageUrl = await uploadToR2(coverKey, coverPng, 'image/png');
  const publishMediaUrl = await uploadToR2(pdfKey, carouselPdf, 'application/pdf');

  // 4. Save Post in Database
  const post = await prisma.post.create({
    data: {
      userId,
      status: 'PENDING_APPROVAL',
      selectedArchetype: 'CONTRARIAN',
      versionA: output.versionA,
      versionB: output.versionB,
      versionC: output.versionC,
      finalText: output.versionA,
      firstCommentText: output.firstCommentText,
      mediaType: 'CAROUSEL_PDF',
      previewImageUrl,
      publishMediaUrl,
      carouselSlides: output.carousel as unknown as object,
      ...(trendId ? { trends: { connect: { id: trendId } } } : {}),
    },
  });

  // 5. Send Unified Telegram Approval Card
  await sendUnifiedApprovalToTelegram({
    chatId: user.telegramChatId,
    postId: post.id,
    postText: output.versionA,
    activeArchetype: 'A',
    previewImageUrl,
  });

  return post.id;
}
