import { executeWithGeminiFallback } from '@/lib/ai-providers';
import { uploadToStorage } from '@/lib/storage';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import fs from 'fs';
import path from 'path';

/**
 * Occasion keywords for automatic AI Art triggering
 */
const OCCASION_KEYWORDS: Record<string, string> = {
  diwali: 'Happy Diwali (Festival of Lights)',
  deepavali: 'Happy Diwali (Festival of Lights)',
  holi: 'Happy Holi (Festival of Colors)',
  christmas: 'Merry Christmas & Year-End Holidays',
  xmas: 'Merry Christmas & Year-End Holidays',
  'new year': 'Happy New Year Celebration',
  thanksgiving: 'Happy Thanksgiving & Gratitude',
  'independence day': 'Independence Day Milestone',
  'republic day': 'Republic Day Milestone',
  'canada day': 'Canada Day Milestone',
  '4th of july': '4th of July Independence Day',
  milestone: 'Company Milestone Celebration',
  anniversary: 'Company Anniversary Milestone',
  'launch day': 'Product Launch Day Milestone',
  funding: 'Funding & Investment Milestone',
  'seed round': 'Seed Round Funding Milestone',
  'series a': 'Series A Funding Milestone',
  bootstrapped: 'Bootstrapping Milestone',
};

/**
 * Detects if a text or headline is discussing a special occasion or holiday
 */
export function detectOccasion(text?: string): string | undefined {
  if (!text) return undefined;

  // Sort keys by length descending so multi-word keys match first
  const sortedKeys = Object.keys(OCCASION_KEYWORDS).sort((a, b) => b.length - a.length);

  for (const key of sortedKeys) {
    // Word boundary regex to ensure 'holi' doesn't match 'holiday'
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      return OCCASION_KEYWORDS[key];
    }
  }
  return undefined;
}

/**
 * Determines whether a post should automatically trigger an AI Editorial Image
 * Rules:
 * 1. Special Occasions / Holidays / Milestones -> ALWAYS AI_ART
 * 2. Weekly Pattern Interrupt: Wednesday ("Purple Cow / Story" day) -> AI_ART
 * 3. User fatigue: If user hasn't used an AI image in the last 6 posts -> AI_ART
 * 4. Otherwise: Default Satori (85% of posts)
 */
export function shouldTriggerAiImage(params: {
  text?: string;
  occasion?: string;
  dayOfWeek?: number; // 0=Sunday, 1=Monday, ..., 3=Wednesday
  consecutiveSatoriCount?: number;
}): boolean {
  const { text, occasion, dayOfWeek = new Date().getDay(), consecutiveSatoriCount = 0 } = params;

  // 1. Explicit or detected special occasion
  if (occasion || detectOccasion(text)) {
    return true;
  }

  // 2. Wednesday Pattern Interrupt ("Purple Cow / Story" day)
  if (dayOfWeek === 3) {
    return true;
  }

  // 3. Last 6 posts were all text/Satori cards -> trigger editorial visual break
  if (consecutiveSatoriCount >= 6) {
    return true;
  }

  return false;
}

/**
 * Converts post text and optional occasion into a ~35-word Flux text-to-image prompt.
 */
export async function convertPostToAiImagePrompt(
  postText: string,
  occasion?: string
): Promise<string> {
  const promptRequest = `You are an elite Art Director for Stripe Press and Linear.
Your job is to turn a B2B LinkedIn post into a 35-to-45 word image generation prompt for Flux.1.

HOW TO DESIGN THE SCENE:
1. EXTRACT A TANGIBLE METAPHOR:
   - Do NOT write generic phrases like "abstract geometric structures" or "B2B editorial illustration".
   - Translate the post's core tension or thesis into a real physical object scene (e.g. precision-machined matte black anodized aluminum hardware, translucent frosted glass prisms, glowing fiber-optic conduits, architectural brutalist monoliths, laser-etched silicon wafers, or glowing brass instruments).
2. LIGHTING & COLOR PALETTE (DO NOT OUTPUT HEX CODES):
   - Default Palette: Deep midnight obsidian void background, matte carbon slate surfaces, lit by a single sharp rim-light of bioluminescent electric cyan.
   ${occasion
      ? `- SPECIAL OCCASION ACTIVE ("${occasion}"): Blend warm festive golden amber candlelight, glowing diya flames, and burnished gold reflections against the deep midnight obsidian background.`
      : ''
    }
3. COMPOSITION FOR LINKEDIN (4:5 RATIO):
   - Isometric studio macro photography, 85mm f/1.8 lens, shallow depth of field, dramatic chiaroscuro lighting.
   - Keep the top 25% of the frame dark, moody, and completely empty (uncluttered dark obsidian negative space).
4. ANTI-TEXT SPECIFICATION:
   - Describe surfaces as "unmarked smooth matte obsidian" and "clean blank glass planes".

LinkedIn Post Content:
"${postText.slice(0, 500)}"

Output ONLY the raw 35-45 word image prompt. Nothing else:`;

  try {
    return await executeWithGeminiFallback(async (ai) => {
      const model = ai.models;
      const response = await model.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: promptRequest,
      });
      const generated = response.text?.trim();
      if (generated && generated.length > 20) {
        // Strip any wrapping quotes or markdown if present
        let cleanPrompt = generated.replace(/^["']|["']$/g, '').trim();
        // Remove direct negative prompt triggers if the model emitted them
        cleanPrompt = cleanPrompt.replace(/,\s*(no text|no letters|no words|no typography).*/i, '');
        return cleanPrompt;
      }
      throw new Error('Gemini returned empty or short image prompt');
    });
  } catch (err) {
    console.warn('[AI Image Prompt] Gemini prompt conversion failed, using curated aesthetic prompt:', err);
    if (occasion) {
      return `Isometric macro studio photography celebrating festive milestone, glowing warm golden amber candlelight, burnished gold reflections on polished obsidian pedestal, deep midnight background with top negative space, 85mm lens, dramatic chiaroscuro`;
    }
    return `Isometric macro studio photography of precision-machined matte black anodized aluminum monolith with internal bioluminescent electric cyan circuit pulse, deep midnight obsidian void in upper frame, unmarked smooth surfaces, 85mm lens, dramatic rim lighting`;
  }
}

/**
 * Provider 1: Cloudflare Workers AI (@cf/black-forest-labs/flux-1-schnell)
 * Checks process.env.CLOUDFLARE_ACCOUNT_ID and process.env.CLOUDFLARE_API_TOKEN.
 * Returns Buffer if successful, or null if unconfigured/failed.
 */
async function fetchImageFromCloudflare(prompt: string): Promise<Buffer | null> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    return null;
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, steps: 4 }),
      signal: AbortSignal.timeout(15000), // 15-second timeout
    });

    if (!res.ok) {
      console.warn(`[Cloudflare Workers AI] HTTP ${res.status}: ${await res.text()}`);
      return null;
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json();
      const base64Data = data.result?.image || data.image;
      if (base64Data) {
        return Buffer.from(base64Data, 'base64');
      }
    }

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength > 1000) {
      return Buffer.from(arrayBuf);
    }
    return null;
  } catch (err) {
    console.warn('[Cloudflare Workers AI] Generation error/timeout, falling back to Pollinations:', err);
    return null;
  }
}

/**
 * Provider 1: Pollinations.ai (Zero-Config Free Default)
 * https://image.pollinations.ai/prompt/...
 * Uses Flux model, 1080x1350 portrait ratio, with 8s timeout.
 */
async function fetchImageFromPollinations(prompt: string): Promise<Buffer | null> {
  const encodedPrompt = encodeURIComponent(prompt.trim());
  // 1080x1350 portrait ratio. nologo=true requests clean output from Pollinations.
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1080&height=1350&model=flux&nologo=true`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'image/png, image/jpeg, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(8000), // 8-second timeout for fast local tests and resilient fallback
    });

    if (!res.ok) {
      console.warn(`[Pollinations.ai] HTTP ${res.status}`);
      return null;
    }

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength > 500) {
      return Buffer.from(arrayBuf);
    }
    return null;
  } catch (err) {
    console.warn('[Pollinations.ai] Fetch failed, checking secondary providers:', err);
    return null;
  }
}

/**
 * Creates a high-end 1080x1350 editorial vector illustration rasterized to true PNG.
 * Guarantees crisp, professional visual aesthetics even when external free image APIs hit IP limits.
 */
function createMinimalEditorialFallbackBuffer(prompt: string): Buffer {
  const isGoldWarm = /gold|warm|festive|diwali|celebration|amber/i.test(prompt);

  const glowPrimary = isGoldWarm ? '#FFB800' : '#00E5FF';
  const glowSecondary = isGoldWarm ? '#FF5500' : '#0070F3';
  const accentLight = isGoldWarm ? '#FFE57F' : '#38BDF8';
  const bgStop1 = isGoldWarm ? '#1a1308' : '#0e1e3e';
  const bgStop2 = isGoldWarm ? '#0d0903' : '#070d1f';
  const bgStop3 = isGoldWarm ? '#050301' : '#03060f';

  const svg = `<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="${bgStop1}"/>
      <stop offset="60%" stop-color="${bgStop2}"/>
      <stop offset="100%" stop-color="${bgStop3}"/>
    </radialGradient>
    <linearGradient id="neonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${glowPrimary}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${glowSecondary}" stop-opacity="0.35"/>
    </linearGradient>
    <linearGradient id="polyAccent" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${glowSecondary}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${accentLight}" stop-opacity="0.45"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1350" fill="url(#bgGrad)"/>

  <!-- Ambient Light Orbs -->
  <circle cx="540" cy="450" r="380" fill="${glowSecondary}" opacity="0.08"/>
  <circle cx="350" cy="650" r="260" fill="${glowPrimary}" opacity="0.06"/>

  <!-- Architectural Isometric Grid Lines -->
  <g stroke="#1e293b" stroke-width="1" opacity="0.45">
    <line x1="140" y1="150" x2="940" y2="150" stroke-dasharray="4,8"/>
    <line x1="140" y1="350" x2="940" y2="350" stroke-dasharray="4,8"/>
    <line x1="140" y1="550" x2="940" y2="550" stroke-dasharray="4,8"/>
    <line x1="140" y1="750" x2="940" y2="750" stroke-dasharray="4,8"/>
    <line x1="140" y1="950" x2="940" y2="950" stroke-dasharray="4,8"/>
    <line x1="140" y1="1150" x2="940" y2="1150" stroke-dasharray="4,8"/>

    <line x1="220" y1="100" x2="220" y2="1200" stroke-dasharray="4,8"/>
    <line x1="540" y1="100" x2="540" y2="1200" stroke-dasharray="4,8"/>
    <line x1="860" y1="100" x2="860" y2="1200" stroke-dasharray="4,8"/>
  </g>

  <!-- Editorial Geometric Core -->
  <circle cx="540" cy="620" r="260" fill="none" stroke="${glowPrimary}" stroke-width="2" opacity="0.2" stroke-dasharray="6,6"/>
  <circle cx="540" cy="620" r="180" fill="none" stroke="url(#neonGlow)" stroke-width="3" opacity="0.8"/>
  <circle cx="540" cy="620" r="110" fill="none" stroke="${accentLight}" stroke-width="1.5" opacity="0.5"/>

  <!-- Dynamic Isometric Polyhedron Faces -->
  <polygon points="540,430 710,540 540,650 370,540" fill="url(#neonGlow)" opacity="0.35" stroke="${glowPrimary}" stroke-width="2"/>
  <polygon points="370,540 540,650 540,830 370,720" fill="url(#bgGrad)" opacity="0.8" stroke="${glowPrimary}" stroke-width="2"/>
  <polygon points="710,540 540,650 540,830 710,720" fill="url(#polyAccent)" opacity="0.5" stroke="${glowPrimary}" stroke-width="2"/>

  <!-- High-Precision Metric Nodes -->
  <circle cx="540" cy="430" r="6" fill="${glowPrimary}"/>
  <circle cx="710" cy="540" r="5" fill="${accentLight}"/>
  <circle cx="370" cy="540" r="5" fill="${accentLight}"/>
  <circle cx="540" cy="650" r="7" fill="#FFFFFF"/>
  <circle cx="540" cy="830" r="5" fill="${glowPrimary}"/>

  <!-- Floating Minimal Data Pulses -->
  <line x1="540" y1="320" x2="540" y2="410" stroke="${glowPrimary}" stroke-width="2" stroke-dasharray="2,4" opacity="0.8"/>
  <circle cx="540" cy="310" r="4" fill="${glowPrimary}" opacity="0.9"/>

  <line x1="260" y1="620" x2="350" y2="620" stroke="${accentLight}" stroke-width="1.5" opacity="0.6"/>
  <line x1="730" y1="620" x2="820" y2="620" stroke="${accentLight}" stroke-width="1.5" opacity="0.6"/>
  <circle cx="250" cy="620" r="3" fill="${accentLight}"/>
  <circle cx="830" cy="620" r="3" fill="${accentLight}"/>

  <!-- Bottom Elevation Shadow -->
  <ellipse cx="540" cy="960" rx="240" ry="30" fill="${glowPrimary}" opacity="0.1"/>
</svg>`;

  try {
    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1080 } });
    return resvg.render().asPng();
  } catch (renderErr) {
    console.warn('[Resvg] Failed to render editorial vector PNG, falling back to raw buffer:', renderErr);
    return Buffer.from(svg, 'utf-8');
  }
}

/**
 * Brand Overlay Spec for Stamping Executive Framing onto AI Images
 */
export interface BrandOverlayOptions {
  authorName?: string;
  authorHandle?: string;
  hookHeadline?: string;
  occasionBadge?: string;
  overlayStyle?: 'subtle_watermark' | 'glass_pill' | 'none';
}

let cachedFontBold: ArrayBuffer | null = null;

function loadBoldFont(): ArrayBuffer {
  if (cachedFontBold) return cachedFontBold;
  const fontPath = path.join(process.cwd(), 'assets', 'fonts', 'Inter-Bold.ttf');
  if (fs.existsSync(fontPath)) {
    const buf = fs.readFileSync(fontPath);
    cachedFontBold = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return cachedFontBold;
  }
  return new ArrayBuffer(8);
}

/**
 * Stamps an elegant, non-intrusive executive watermark pill in the corner of the AI artwork.
 * Keeps 95% of the visual space clean so the artwork looks like a premier magazine/editorial piece,
 * while stamping subtle founder ownership.
 */
export async function stampBrandOverlayOnAiImage(
  baseImageBuffer: Buffer,
  options?: BrandOverlayOptions
): Promise<Buffer> {
  const { authorName, authorHandle, hookHeadline, occasionBadge, overlayStyle = 'subtle_watermark' } = options || {};

  // If overlayStyle is 'none' or no branding provided, return pure raw AI artwork buffer
  if (overlayStyle === 'none' || (!authorName && !authorHandle && !hookHeadline && !occasionBadge)) {
    return baseImageBuffer;
  }

  try {
    const boldFont = loadBoldFont();
    const bgDataUri = `data:image/png;base64,${baseImageBuffer.toString('base64')}`;

    const handleText = authorHandle || (authorName ? `@${authorName.toLowerCase().replace(/\s+/g, '')}` : '@founder');
    const badgeText = occasionBadge || 'EDITORIAL';

    // Elegant, ultra-clean editorial layout
    const overlayElement: any = {
      type: 'div',
      props: {
        style: {
          width: 1088,
          height: 1344,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px 48px',
          position: 'relative',
          backgroundImage: `url(${bgDataUri})`,
          backgroundSize: 'cover',
        },
        children: [
          // Top subtle author watermark pill (floating discreetly in top right/left)
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 18px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(7, 13, 31, 0.65)',
                      border: '1px solid rgba(0, 210, 255, 0.25)',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: 15,
                      fontWeight: 700,
                      letterSpacing: '0.5px',
                    },
                    children: authorName ? `${authorName} • ${handleText}` : handleText,
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      padding: '6px 14px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(0, 210, 255, 0.08)',
                      border: '1px solid rgba(0, 210, 255, 0.3)',
                      color: '#00E5FF',
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '1px',
                    },
                    children: badgeText.toUpperCase(),
                  },
                },
              ],
            },
          },
          // Bottom minimal anchor: only render a subtle single-line pill if hookHeadline provided
          hookHeadline
            ? {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignSelf: 'flex-start',
                    maxWidth: '85%',
                    padding: '12px 20px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(7, 13, 31, 0.75)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          color: '#FFFFFF',
                          fontSize: 18,
                          fontWeight: 700,
                          lineHeight: 1.3,
                        },
                        children: hookHeadline.slice(0, 80),
                      },
                    },
                  ],
                },
              }
            : {
                type: 'div',
                props: { style: { display: 'flex' } },
              },
        ],
      },
    };

    const svg = await satori(overlayElement, {
      width: 1088,
      height: 1344,
      fonts: [
        {
          name: 'Inter',
          data: boldFont,
          weight: 700,
          style: 'normal',
        },
      ],
    });

    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1088 } });
    return resvg.render().asPng();
  } catch (overlayErr) {
    console.warn('[Brand Overlay] Failed to stamp branding on AI image, returning raw buffer:', overlayErr);
    return baseImageBuffer;
  }
}

/**
 * Automatically crops off the bottom margin (default 7%, ~95px on 1350px height) where
 * free AI generation providers (like Pollinations.ai) occasionally place watermarks or logos,
 * and scales/zooms the image up so it seamlessly fills the full 1080x1350 frame without distortion.
 */
export function cropBottomAndZoomImage(
  imageBuffer: Buffer,
  cropRatio = 0.07
): Buffer {
  try {
    const isPng = imageBuffer.length > 8 && imageBuffer[0] === 0x89 && imageBuffer[1] === 0x50;
    const isJpeg = imageBuffer.length > 2 && imageBuffer[0] === 0xff && imageBuffer[1] === 0xd8;
    const mime = isPng ? 'image/png' : isJpeg ? 'image/jpeg' : 'image/png';

    const base64 = imageBuffer.toString('base64');
    const dataUri = `data:${mime};base64,${base64}`;

    const originalW = 1080;
    const originalH = 1350;

    // Scale so that keeping (1 - cropRatio) of height stretches to fill full originalH:
    const zoomRatio = 1 / (1 - cropRatio); // ~1.075
    const zoomedW = Math.round(originalW * zoomRatio);
    const zoomedH = Math.round(originalH * zoomRatio);

    // Center horizontally, anchor to top (y=0) so the bottom watermark is pushed past originalH
    const offsetX = Math.round((originalW - zoomedW) / 2);
    const offsetY = 0;

    const svg = `<svg width="${originalW}" height="${originalH}" viewBox="0 0 ${originalW} ${originalH}" xmlns="http://www.w3.org/2000/svg">
  <image href="${dataUri}" x="${offsetX}" y="${offsetY}" width="${zoomedW}" height="${zoomedH}" preserveAspectRatio="none" />
</svg>`;

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: originalW },
    });
    const renderedPng = resvg.render().asPng();
    return Buffer.from(renderedPng);
  } catch (err) {
    console.warn('[Image Crop] Failed to crop bottom and zoom, returning original buffer:', err);
    return imageBuffer;
  }
}

/**
 * Generates the raw custom AI editorial artwork buffer without requiring Supabase upload.
 * Useful for local test-lab staging and offline pipelines.
 * Gracefully handles overloaded arguments: (postText, occasion, brandOptions) or (postText, runId, occasion)
 */
export async function generateCustomAiImageBuffer(
  postText: string,
  arg2?: string | BrandOverlayOptions,
  arg3?: string | BrandOverlayOptions
): Promise<{ buffer: Buffer; prompt: string }> {
  let occasion: string | undefined;
  let brandOptions: BrandOverlayOptions | undefined;

  if (typeof arg2 === 'object' && arg2 !== null) {
    brandOptions = arg2 as BrandOverlayOptions;
  } else if (typeof arg2 === 'string') {
    if (typeof arg3 === 'string') {
      occasion = arg3;
    } else {
      occasion = arg2;
    }
  }

  if (typeof arg3 === 'object' && arg3 !== null) {
    brandOptions = arg3 as BrandOverlayOptions;
  }

  const detected = occasion || detectOccasion(postText);
  const artPrompt = await convertPostToAiImagePrompt(postText, detected);

  // Image Generation Waterfall:
  // 1. Pollinations.ai (Free zero-config Flux default)
  // 2. Cloudflare Workers AI Flux (@cf/black-forest-labs/flux-1-schnell) when credentials configured
  // 3. Local High-End Editorial Vector Fallback Buffer (Offline/Deterministic)
  let imageBuffer: Buffer | null = await fetchImageFromPollinations(artPrompt);
  if (!imageBuffer) {
    imageBuffer = await fetchImageFromCloudflare(artPrompt);
  }
  if (!imageBuffer) {
    imageBuffer = createMinimalEditorialFallbackBuffer(artPrompt);
  }

  // 1. Watermark-Free Sanitization: Crop bottom ~7% and zoom to fill frame
  if (imageBuffer) {
    imageBuffer = cropBottomAndZoomImage(imageBuffer, 0.07);
  }

  // 2. Stamp brand overlay (author pill + hook) if requested or brandOptions present
  if (brandOptions && imageBuffer) {
    imageBuffer = await stampBrandOverlayOnAiImage(imageBuffer, {
      ...brandOptions,
      occasionBadge: detected || brandOptions.occasionBadge,
    });
  }

  return { buffer: imageBuffer, prompt: artPrompt };
}

/**
 * Main Architectural Entry Point:
 * Generates custom AI editorial artwork (Pollinations.ai default -> Cloudflare Workers AI when keys exist).
 * Uploads resulting image buffer to Supabase Storage ('vokvelo-media') and returns the public URL.
 */
export async function generateCustomAiImage(
  postText: string,
  postId: string,
  occasion?: string
): Promise<string> {
  const { buffer: imageBuffer } = await generateCustomAiImageBuffer(postText, occasion);

  // Upload to Supabase Storage bucket ('vokvelo-media')
  const timestamp = Date.now();
  const filePath = `posts/${postId}/ai_art_${timestamp}.png`;

  const publicUrl = await uploadToStorage(filePath, imageBuffer, 'image/png');
  return publicUrl;
}