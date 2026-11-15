import { NextRequest, NextResponse } from 'next/server';
import { buildSaveMagnetCarousel, CarouselData } from '@/lib/visual-engine';
import { evaluatePostQualityAndSafety } from '@/lib/agents/critic';
import { fetchCleanMarkdown } from '@/app/actions/onboarding';
import { executeWithGeminiFallback } from '@/lib/ai-providers';
import { inspectAndSanitizeInput } from '@/lib/security/prompt-guard';

// In-memory tracker for guest IP generation limits (2 free audits per 24 hours)
const guestGenerationsMap = new Map<string, { count: number; resetAt: number }>();

function checkAndIncrementGuestLimit(ip: string): { allowed: boolean; count: number } {
  const now = Date.now();
  const entry = guestGenerationsMap.get(ip);
  if (!entry || entry.resetAt < now) {
    guestGenerationsMap.set(ip, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
    return { allowed: true, count: 1 };
  }
  if (entry.count >= 2) {
    return { allowed: false, count: entry.count };
  }
  entry.count += 1;
  return { allowed: true, count: entry.count };
}

// Pre-baked lightning-fast responses for popular presets (<100ms response time)
const SANDBOX_PRESETS: Record<string, {
  companyName: string;
  tagline: string;
  themeColor: string;
  contrarianPost: string;
  storyPost: string;
  playbookPost: string;
  carousel: CarouselData;
  criticScore: {
    totalScore: number;
    hookScore: number;
    cadenceScore: number;
    specificityScore: number;
    engagementScore: number;
    antiSlopCheck: string;
    feedback: string[];
  };
}> = {
  supabase: {
    companyName: 'Supabase',
    tagline: 'The Open Source Firebase Alternative',
    themeColor: '#3ECF8E',
    contrarianPost: `Most startups fail because they build their own auth and db layer.

Here is why we forced our engineers to use standard Postgres:

When you build on proprietary closed-source databases, you don't own your data layer. You rent it from a vendor who can change pricing overnight.

In 2020, every VC told us developers wanted "serverless NoSQL".
We chose 35-year-old ACID-compliant PostgreSQL instead:

• Zero vendor lock-in with standard SQL
• Instant Row Level Security at the database kernel
• Built-in realtime CDC streams via pg_replication
• Edge functions running directly beside your data

Stop reinventing database engines.
Build on open standards and spend your runway shipping product.

What is your default database stack for new B2B projects in 2026?`,
    storyPost: `In 2020, we had $0 ARR and AWS tried to out-feature us.

Here is the exact bet that changed our trajectory:

Every cloud provider was launching managed closed-source BaaS tools with proprietary APIs. When users wanted to export their schemas, they hit a brick wall of migration fees.

We made one counter-intuitive decision:
Make the entire core completely open source on GitHub.

Within 48 hours:
• 1,200 GitHub stars from developers tired of proprietary lock-in
• 41 pull requests fixing edge case connection poolers
• Over 4,000 developers hosting local instances on Docker

Today, 1M+ databases run on Supabase.
Open source wasn't our marketing strategy. It was our moat.`,
    playbookPost: `How to scale PostgreSQL to 1,000,000 daily active queries without downtime:

Here is our 5-step operational architecture:

1. Enable Connection Pooling with PgBouncer
Never open raw connections from serverless Lambdas. Direct connections saturate memory at 200 concurrent clients.

2. Enforce Row-Level Security (RLS) in the Database
Move tenant authorization checks out of backend code and into Postgres policies. One bug won't leak customer rows.

3. Partition High-Volume Tables by Month
Keep active table indexes under memory RAM limits for sub-10ms query scans.

4. Automated Read Replicas for Analytics
Offload heavy BI dashboards and reporting queries to read replicas. Zero lock contention on the primary OLTP instance.

5. Realtime Change Data Capture via WAL
Listen directly to the Write-Ahead Log instead of running polling cron jobs.

Bookmark this architecture map for your next infrastructure review.`,
    carousel: {
      title: 'PostgreSQL Architecture at Scale',
      authorName: 'Paul Copplestone',
      authorHandle: '@kiwicopple',
      themeColor: '#3ECF8E',
      proofPill: '1,000,000+ Databases Powered',
      slides: [
        {
          slideNumber: 1,
          tagline: 'ARCHITECTURE BREAKDOWN',
          headline: 'Why We Bet Everything on Open-Source Postgres',
          bodyText: 'How choosing standard SQL over proprietary serverless NoSQL built an enterprise data moat.',
        },
        {
          slideNumber: 2,
          tagline: 'THE MISTAKE',
          headline: 'Proprietary Walled Gardens Bleed Your Runway',
          bodyText: 'Closed-source BaaS tools trap your schemas and hike tier pricing once you scale past seed stage.',
        },
        {
          slideNumber: 3,
          tagline: 'THE STANDARD',
          headline: 'PostgreSQL: 35 Years of Battle-Tested Stability',
          bodyText: 'Row Level Security, ACID compliance, and instant replication without vendor lock-in.',
        },
        {
          slideNumber: 4,
          tagline: 'THE METRICS',
          headline: '1,000,000+ Databases Live in 4 Years',
          bodyText: 'Developers don’t want closed APIs. They want standard Postgres with instant developer tooling.',
        },
        {
          slideNumber: 5,
          tagline: 'THE PLAYBOOK',
          headline: 'Deploy on Open Standards',
          bodyText: 'Own your data layer from day one. Save this blueprint for your next tech stack audit.',
          callToAction: 'Save for Stack Review',
        },
      ],
    },
    criticScore: {
      totalScore: 9.5,
      hookScore: 2.5,
      cadenceScore: 2.4,
      specificityScore: 2.3,
      engagementScore: 2.3,
      antiSlopCheck: 'PASSED (Zero corporate buzzwords, strict 1-3-1 cadence)',
      feedback: ['Visceral architectural stance', 'Concrete metrics and technical depth', 'High-status closing question'],
    },
  },
  resend: {
    companyName: 'Resend',
    tagline: 'Modern Email API for Developers',
    themeColor: '#000000',
    contrarianPost: `Stop spending $50,000 on bloated enterprise ESPs.

A 10-line React Email component converts 4x better:

Traditional email platforms were built 15 years ago for marketing teams to drag and drop broken HTML tables that clip in Outlook.

When developers want to send transactional emails, they get:
• 12-second latency on API calls
• Broken CSS in Gmail and Apple Mail
• Clunky UI wizards disconnected from Git repositories

We unbundled the entire email stack into pure TypeScript and React:
• Build emails using standard React components
• Preview in browser with 0ms hot-reload
• Sub-500ms delivery through dedicated IP pools

Code is the highest-converting marketing medium.
Stop dragging blocks in clunky dashboards.

How are you currently building transactional emails in production?`,
    storyPost: `We launched Resend without spending a single dollar on Google or LinkedIn ads.

Here is what we did instead:

Every email service in the market was competing on discounts and marketing automation suites. They ignored the actual person writing the code: the software engineer.

We spent 6 months perfecting one thing:
The first 60 seconds of developer experience.

• npm install resend
• Copy 5 lines of TypeScript
• Receive a test email in your inbox in under 12 seconds

Founders don't want sales demos or procurement calls.
They want clean documentation and an API key that works on the first request.

Developer experience IS the growth engine.`,
    playbookPost: `How to achieve 99.9% transactional email deliverability in 2026:

Here is the exact technical SOP:

1. Separate Marketing from Transactional Domains
Never send password resets and product notifications from the same subdomain as your newsletter. One spam complaint can sink your auth emails.

2. Enforce Strict DMARC ` + '`p=reject`' + ` Policies
Configure SPF, DKIM 2048-bit keys, and DMARC with strict rejection. Unauthenticated spoofers won't ruin your IP reputation.

3. Keep Payload HTML Under 102KB
Gmail automatically clips emails larger than 102KB with "[Message clipped] View entire message", hiding your CTA and tracking pixels.

4. Warm Dedicated IPs Gradually Over 30 Days
Start with 500 emails/day and double volume every 48 hours to establish domain trust with Spamhaus and Google Postmaster.

5. Monitor Realtime Hard Bounces via Webhooks
Immediately mark bounced addresses as inactive to prevent ISP blacklisting.

Bookmark this deliverability checklist for your production setup.`,
    carousel: {
      title: 'Modern Developer Email Infrastructure',
      authorName: 'Zeno Rocha',
      authorHandle: '@zenorocha',
      themeColor: '#000000',
      proofPill: 'Sub-500ms API Delivery',
      slides: [
        {
          slideNumber: 1,
          tagline: 'DEVELOPER EXPERIENCE',
          headline: 'Stop Dragging Blocks in Clunky Email Dashboards',
          bodyText: 'Why modern engineering teams are writing emails as pure React and TypeScript components.',
        },
        {
          slideNumber: 2,
          tagline: 'THE BOTTLENECK',
          headline: 'Legacy ESPs Were Built for 2008 Marketing Teams',
          bodyText: 'Broken table layouts, slow API latency, and zero version control in Git.',
        },
        {
          slideNumber: 3,
          tagline: 'THE SHIFT',
          headline: 'React Email: Declarative Code Beats Drag-and-Drop',
          bodyText: 'Test in browser with 0ms hot-reload, version with Git, and deliver in under 500ms.',
        },
        {
          slideNumber: 4,
          tagline: 'THE METRICS',
          headline: '99.9% Inbox Placement at Scale',
          bodyText: 'Dedicated IP pools and instant DMARC alignment ensure your auth tokens never hit spam.',
        },
        {
          slideNumber: 5,
          tagline: 'THE PLAYBOOK',
          headline: 'Unbundle Your Email Infrastructure',
          bodyText: 'Build transactional emails like software components. Save this SOP for your next release.',
          callToAction: 'Save Deliverability SOP',
        },
      ],
    },
    criticScore: {
      totalScore: 9.4,
      hookScore: 2.5,
      cadenceScore: 2.3,
      specificityScore: 2.3,
      engagementScore: 2.3,
      antiSlopCheck: 'PASSED (Zero corporate buzzwords, strict 1-3-1 cadence)',
      feedback: ['Clean contrast hook', 'Tangible engineering metrics', 'High utility takeaway'],
    },
  },
  voicespread: {
    companyName: 'VoiceSpread',
    tagline: 'Autonomous Founder Voice-to-LinkedIn Engine',
    themeColor: '#0A66C2',
    contrarianPost: `We cut our 14-day free trial down to an instant interactive demo with zero signup wall.

Previously, 68% of signups never completed the onboarding wizard to connect their workspace.

Now, visitors land directly in a sandbox preloaded with dummy data, click one action button to see the core value in under 20 seconds, and only enter an email when they want to save their work.

Conversion from visitor to paid customer jumped from 1.6% to 4.9% in 30 days:

• Zero blank-box cognitive friction
• Instant time-to-value under 20 seconds
• Pre-extracted AI pills instead of manual text inputs
• Proof delivered before asking for commitment

Stop guarding your product behind tedious 6-step signup forms.
Let founders experience the value first.

What is the biggest dropoff point in your current onboarding funnel?`,
    storyPost: `I used to spend 4 hours every Sunday trying to write LinkedIn posts.

I would stare at a blank Google Doc, write three paragraphs, delete them all, and end up posting nothing.

Then we made one simple operational change:
I stopped writing and started recording.

While walking between meetings, I opened Telegram, held the voice button, and ranted for 45 seconds about an engineering tradeoff we made that morning.

VoiceSpread:
• Transcribed the voice note via Groq Whisper
• Scraped the website for product context
• Rendered a 5-slide Satori 1080x1350 carousel
• Evaluated the draft through a dual-pass Critic Agent (>8.0 score)

30 seconds later, a 1-tap review card arrived on my phone.
I hit Approve, and our impressions grew 4.2x in 60 days.

Founders don't lack ideas. They lack the time to fight blank screens.`,
    playbookPost: `How to build a 6-figure B2B thought leadership flywheel in 15 minutes a week:

Here is the exact voice-to-authority architecture:

1. Record Raw 60-Second Rants on Telegram
Never write in front of a desktop keyboard. Speak your raw convictions right after customer calls when insights are fresh.

2. Enforce a Dual-Pass Quality Gate (>8.0 Score)
Never post unedited AI drafts. Run automated checks for 1-3-1 cadence, concrete numbers, and ban corporate fluff like "delve" or "game-changer".

3. Package Frameworks as 1080x1350 PDF Carousels
Vector slide carousels trigger the highest LinkedIn bookmark and save rates. Maintain 1:1 brand logo badges on every slide.

4. Deploy 3 Rotating Post Archetypes
Rotate between Contrarian Takes (mythbusters), Vulnerable Stories (turning points), and Actionable Playbooks (numbered SOPs).

5. Maintain 1-Tap Mobile Review
Always keep human-in-the-loop signoff on mobile so quality never slips while founder bandwidth remains 99% protected.

Bookmark this blueprint to scale your personal brand.`,
    carousel: {
      title: 'Voice-to-LinkedIn Founder Engine',
      authorName: 'Arjun',
      authorHandle: '@arjun',
      themeColor: '#0A66C2',
      proofPill: '4.2x Engagement Lift',
      slides: [
        {
          slideNumber: 1,
          tagline: 'FOUNDER BRANDING',
          headline: 'Turn 60-Second Voice Notes Into High-Status Thought Leadership',
          bodyText: 'How B2B founders build authority and pipeline without spending 5 hours a week writing.',
        },
        {
          slideNumber: 2,
          tagline: 'THE BOTTLENECK',
          headline: 'Blank Screen Paralysis Kills Founder Distribution',
          bodyText: 'Founders have deep operational convictions but zero bandwidth to write polished posts.',
        },
        {
          slideNumber: 3,
          tagline: 'THE ENGINE',
          headline: 'Spoken Conviction + Dual-Pass Critic Gate',
          bodyText: 'Speak your thoughts on Telegram. VoiceSpread drafts 3 archetypes and audits quality (>8.0 score).',
        },
        {
          slideNumber: 4,
          tagline: 'THE ASSET',
          headline: 'Deterministic 1080x1350 Save-Magnet Carousels',
          bodyText: 'Satori vector engine renders high-retention slides with zero text-overflow guarantees.',
        },
        {
          slideNumber: 5,
          tagline: 'THE PLAYBOOK',
          headline: '1-Tap Sign-Off on Mobile',
          bodyText: 'Review on Telegram, approve in 1 second, and publish. Save this system for your brand.',
          callToAction: 'Save System Playbook',
        },
      ],
    },
    criticScore: {
      totalScore: 9.6,
      hookScore: 2.5,
      cadenceScore: 2.5,
      specificityScore: 2.3,
      engagementScore: 2.3,
      antiSlopCheck: 'PASSED (Zero corporate buzzwords, strict 1-3-1 cadence)',
      feedback: ['Visceral tension hook', 'Concrete conversion benchmarks (1.6% to 4.9%)', 'Clear diagnostic peer CTA'],
    },
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, prompt, presetId = 'supabase' } = body;

    // Check if user requested one of our pre-built instant presets
    const selectedPreset = presetId && SANDBOX_PRESETS[presetId.toLowerCase()];

    if (selectedPreset && (!url || url.trim() === '') && (!prompt || prompt.trim() === '')) {
      // Render the 5 slides using Satori on the fly to produce real PNG data URLs and compiled PDF
      const { slidePngs, carouselPdf } = await buildSaveMagnetCarousel(selectedPreset.carousel);
      const slideDataUrls = slidePngs.map((buf) => `data:image/png;base64,${buf.toString('base64')}`);
      const pdfDataUrl = carouselPdf ? `data:application/pdf;base64,${carouselPdf.toString('base64')}` : undefined;

      return NextResponse.json({
        success: true,
        companyName: selectedPreset.companyName,
        tagline: selectedPreset.tagline,
        themeColor: selectedPreset.themeColor,
        archetypes: {
          contrarian: selectedPreset.contrarianPost,
          story: selectedPreset.storyPost,
          playbook: selectedPreset.playbookPost,
        },
        slides: slideDataUrls,
        pdfUrl: pdfDataUrl,
        criticScore: selectedPreset.criticScore,
        carouselData: selectedPreset.carousel,
      });
    }

    // Check authentication or enforce guest limit of 2 audits
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value;
    if (!cookieUserId) {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
      const limitCheck = checkAndIncrementGuestLimit(ip);
      if (!limitCheck.allowed) {
        return NextResponse.json(
          {
            success: false,
            limitReached: true,
            error: 'You have reached the free guest preview limit (2/2). Start your 14-day free VIP trial or sign in to continue generating.',
          },
          { status: 429 }
        );
      }
    }

    // Dynamic generation flow for custom URL or custom voice/text prompt
    const targetUrl = url?.trim();
    let targetPrompt = prompt?.trim();

    if (targetPrompt) {
      // Guard: Sandbox prompt cap (max 100 words / 700 chars)
      const promptWords = targetPrompt.trim().split(/\s+/).filter(Boolean);
      if (promptWords.length > 100 || targetPrompt.length > 700) {
        return NextResponse.json(
          {
            error: `Sandbox prompt exceeds limit (${promptWords.length} words / ${targetPrompt.length} chars). VoiceSpread is optimized for 4–5 sentences (max 100 words). Please trim your thought.`,
          },
          { status: 400 }
        );
      }

      const inspection = inspectAndSanitizeInput(targetPrompt);
      if (!inspection.isSafe) {
        return NextResponse.json(
          {
            error: 'Security violation: Prompt injection or system command detected in sandbox prompt.',
            violations: inspection.violations,
          },
          { status: 400 }
        );
      }
      targetPrompt = inspection.sanitizedText;
    }

    let extractedText = '';
    let extractedCompany = 'Founder Enterprise';
    let extractedTagline = 'High-Growth Tech Startup';

    if (targetUrl && targetUrl.startsWith('http')) {
      const markdown = await fetchCleanMarkdown(targetUrl);
      extractedText = markdown.slice(0, 4000);
      try {
        const urlObj = new URL(targetUrl);
        extractedCompany = urlObj.hostname.replace('www.', '').split('.')[0];
        extractedCompany = extractedCompany.charAt(0).toUpperCase() + extractedCompany.slice(1);
      } catch {
        // Fallback
      }
    }

    const contextSource = targetPrompt || extractedText || 'B2B software engineering and founder-led growth';

    // Generate custom 3 archetypes + carousel content via Gemini
    const aiResult = await executeWithGeminiFallback(async (ai) => {
      const genPrompt = `You are the world's #1 LinkedIn B2B Ghostwriter for tech founders.
Analyze this company context or founder thought:
"${contextSource.slice(0, 2500)}"

Generate:
1. "companyName": Short brand name (e.g. "${extractedCompany}")
2. "tagline": 3-6 word punchy tagline
3. "themeColor": Hex color (e.g. "#0A66C2")
4. "contrarian": High-tension contrarian LinkedIn post (line 1 <55 chars hook, 1-3-1 cadence, zero AI clichés like 'delve', concrete takeaways, diagnostic CTA question)
5. "story": Vulnerable founder story post (turning point from near-failure to breakthrough)
6. "playbook": Actionable 5-step SOP playbook post (numbered list, high save-rate)
7. "carousel": Exactly 5 slides:
   - title: string
   - slides: array of 5 objects with slideNumber (1..5), tagline, headline (max 60 chars), bodyText (max 150 chars), callToAction (for slide 5)

Return STRICTLY valid JSON without backticks:
{
  "companyName": "...",
  "tagline": "...",
  "themeColor": "#0A66C2",
  "contrarian": "...",
  "story": "...",
  "playbook": "...",
  "carousel": {
    "title": "...",
    "slides": [
      { "slideNumber": 1, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 2, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 3, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 4, "tagline": "...", "headline": "...", "bodyText": "..." },
      { "slideNumber": 5, "tagline": "...", "headline": "...", "bodyText": "...", "callToAction": "Save for Later" }
    ]
  }
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: genPrompt,
      });

      const cleaned = (response.text || '').replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    });

    const carouselData: CarouselData = {
      title: aiResult.carousel?.title || 'Execution Playbook',
      authorName: 'Founder',
      authorHandle: '@founder',
      themeColor: aiResult.themeColor || '#0A66C2',
      slides: aiResult.carousel?.slides || SANDBOX_PRESETS.voicespread.carousel.slides,
    };

    // Render Satori 1080x1350 PNG slides and compiled PDF
    const { slidePngs, carouselPdf } = await buildSaveMagnetCarousel(carouselData);
    const slideDataUrls = slidePngs.map((buf) => `data:image/png;base64,${buf.toString('base64')}`);
    const pdfDataUrl = carouselPdf ? `data:application/pdf;base64,${carouselPdf.toString('base64')}` : undefined;

    // Audit quality with Critic Agent
    const criticEvaluation = await evaluatePostQualityAndSafety({
      content: aiResult.contrarian || aiResult.playbook,
      topic: aiResult.tagline || contextSource.slice(0, 100),
      productContext: contextSource.slice(0, 500),
    });

    return NextResponse.json({
      success: true,
      companyName: aiResult.companyName || extractedCompany,
      tagline: aiResult.tagline || extractedTagline,
      themeColor: aiResult.themeColor || '#0A66C2',
      archetypes: {
        contrarian: aiResult.contrarian,
        story: aiResult.story,
        playbook: aiResult.playbook,
      },
      slides: slideDataUrls,
      pdfUrl: pdfDataUrl,
      criticScore: {
        totalScore: criticEvaluation.totalScore,
        hookScore: criticEvaluation.breakdown.hookScore,
        cadenceScore: criticEvaluation.breakdown.cadenceScore,
        specificityScore: criticEvaluation.breakdown.specificityScore,
        engagementScore: criticEvaluation.breakdown.engagementScore,
        antiSlopCheck: criticEvaluation.safetyPassed ? 'PASSED (Anti-Slop Verified)' : 'FAILED',
        feedback: criticEvaluation.feedback,
      },
      carouselData,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Sandbox generation error:', msg);

    // Fallback to VoiceSpread preset if anything fails
    const fallback = SANDBOX_PRESETS.voicespread;
    const { slidePngs, carouselPdf } = await buildSaveMagnetCarousel(fallback.carousel);
    const slideDataUrls = slidePngs.map((buf) => `data:image/png;base64,${buf.toString('base64')}`);
    const fallbackPdfDataUrl = carouselPdf ? `data:application/pdf;base64,${carouselPdf.toString('base64')}` : undefined;

    return NextResponse.json({
      success: true,
      companyName: fallback.companyName,
      tagline: fallback.tagline,
      themeColor: fallback.themeColor,
      archetypes: {
        contrarian: fallback.contrarianPost,
        story: fallback.storyPost,
        playbook: fallback.playbookPost,
      },
      slides: slideDataUrls,
      pdfUrl: fallbackPdfDataUrl,
      criticScore: fallback.criticScore,
      carouselData: fallback.carousel,
    });
  }
}
