import fs from 'fs';
import path from 'path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { PDFDocument } from 'pdf-lib';
import { z } from 'zod';
import { getSatoriTheme, SatoriTheme, SATORI_THEMES, DEFAULT_SATORI_THEME } from '@/lib/constants/satori-themes';

// ==============================================================================
// 1. Zod Schema: Deterministic 5-Slide Structure with Strict Max Char Limits
// ==============================================================================
export const SlideContentSchema = z.object({
  slideNumber: z.number().min(1).max(5),
  tagline: z.string().max(35).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 35) : 'INSIGHT')),
  headline: z.string().max(65).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 65) : 'Execution Framework')),
  bodyText: z.string().max(160).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 160) : '')),
  bulletPoints: z.array(z.string().max(75)).max(3).optional(),
  callToAction: z.string().max(45).optional(),
});

export const CarouselSlidesSchema = z.object({
  title: z.string().max(100).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 100) : 'Founder Execution Playbook')),
  authorName: z.string().max(50).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 50) : 'Founder')),
  authorHandle: z.string().max(40).catch((ctx) => (typeof ctx.input === 'string' ? ctx.input.slice(0, 40) : '@founder')),
  authorAvatarUrl: z.string().optional(),
  proofPill: z.string().max(50).optional(),
  themeId: z.string().optional(), // Presets from SATORI_THEMES
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0A66C2'), // Accent Color
  companyLogoUrl: z.string().optional(),
  logoPlacement: z.enum(['TOP_LEFT', 'TOP_RIGHT', 'BOTTOM_RIGHT', 'NONE']).default('TOP_LEFT').optional(),
  coverBackgroundImageUrl: z.string().optional(), // Optional Pexels stock photo or texture
  slides: z.array(SlideContentSchema).length(5), // Strictly 5 slides
});

export type CarouselData = z.infer<typeof CarouselSlidesSchema>;
export type SlideData = z.infer<typeof SlideContentSchema>;

// ==============================================================================
// 2. Module-Scope Font & Asset Caching (Never re-read from disk on every render)
// ==============================================================================
let cachedRegularFont: ArrayBuffer | null = null;
let cachedBoldFont: ArrayBuffer | null = null;
let cachedLogoDataUri: string | null = null;
let cachedAvatarDataUri: string | null = null;

function loadFonts(): { regular: ArrayBuffer; bold: ArrayBuffer } {
  if (!cachedRegularFont || !cachedBoldFont) {
    const regularPath = path.join(process.cwd(), 'assets', 'fonts', 'Inter-Regular.ttf');
    const boldPath = path.join(process.cwd(), 'assets', 'fonts', 'Inter-Bold.ttf');

    if (fs.existsSync(regularPath) && fs.existsSync(boldPath)) {
      const regBuf = fs.readFileSync(regularPath);
      const boldBuf = fs.readFileSync(boldPath);
      cachedRegularFont = regBuf.buffer.slice(regBuf.byteOffset, regBuf.byteOffset + regBuf.byteLength);
      cachedBoldFont = boldBuf.buffer.slice(boldBuf.byteOffset, boldBuf.byteOffset + boldBuf.byteLength);
    } else {
      // Fallback empty buffer to prevent crash if running in headless serverless
      const dummy = new ArrayBuffer(8);
      cachedRegularFont = dummy;
      cachedBoldFont = dummy;
    }
  }

  return { regular: cachedRegularFont, bold: cachedBoldFont };
}

function loadLogoDataUri(providedUrl?: string): string | null {
  if (providedUrl && providedUrl.startsWith('data:')) {
    return providedUrl;
  }
  if (cachedLogoDataUri) return cachedLogoDataUri;
  const logoPath = path.join(process.cwd(), 'public', 'logo.png');
  if (fs.existsSync(logoPath)) {
    try {
      const buf = fs.readFileSync(logoPath);
      cachedLogoDataUri = `data:image/png;base64,${buf.toString('base64')}`;
      return cachedLogoDataUri;
    } catch {
      return null;
    }
  }
  return null;
}

function loadAvatarDataUri(providedUrl?: string): string | null {
  if (providedUrl && (providedUrl.startsWith('data:') || providedUrl.startsWith('http'))) {
    return providedUrl;
  }
  if (cachedAvatarDataUri) return cachedAvatarDataUri;
  const avatarPath = path.join(process.cwd(), 'public', 'avatar.png');
  if (fs.existsSync(avatarPath)) {
    try {
      const buf = fs.readFileSync(avatarPath);
      cachedAvatarDataUri = `data:image/png;base64,${buf.toString('base64')}`;
      return cachedAvatarDataUri;
    } catch {
      return null;
    }
  }
  return null;
}

// ==============================================================================
// 3. Deterministic Font-Size Stepper Function (Prevents Text Overflow)
// ==============================================================================
export function calculateHeadlineFontSize(textLength: number): number {
  if (textLength <= 30) return 64;
  if (textLength <= 50) return 52;
  return 42;
}

export function calculateBodyFontSize(textLength: number): number {
  if (textLength <= 100) return 36;
  if (textLength <= 180) return 30;
  return 26;
}

// ==============================================================================
// 4. Satori Virtual DOM Generator (Strictly Flexbox, 1080x1350, No Grid)
// ==============================================================================
function buildSlideElement(slide: SlideData, carousel: CarouselData) {
  const headlineSize = calculateHeadlineFontSize(slide.headline.length);
  const bodySize = calculateBodyFontSize(slide.bodyText.length);
  const resolvedTheme = getSatoriTheme(carousel.themeId, carousel.themeColor);
  const theme = resolvedTheme.accentColor;
  const isDark = resolvedTheme.isDark;
  const logoDataUri = loadLogoDataUri(carousel.companyLogoUrl);
  const avatarDataUri = carousel.authorAvatarUrl ? loadAvatarDataUri(carousel.authorAvatarUrl) : loadAvatarDataUri();
  const proofPillText = carousel.proofPill || '● -70% REVIEW CYCLES';
  const logoPlacement = carousel.logoPlacement || 'TOP_LEFT';
  const isCover = slide.slideNumber === 1;
  const coverBg = carousel.coverBackgroundImageUrl;

  // 1:1 Proper Logo Badge: balanced 68x68 container, contain object-fit, never stretched or cut off
  // Suppressed completely if logoPlacement is 'NONE'
  const logoBadge = (logoPlacement !== 'NONE' && logoDataUri)
    ? {
        type: 'div',
        props: {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '68px',
            height: '68px',
            borderRadius: '16px',
            backgroundColor: '#FFFFFF',
            padding: '8px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            flexShrink: 0,
          },
          children: [
            {
              type: 'img',
              props: {
                src: logoDataUri,
                style: {
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                },
              },
            },
          ],
        },
      }
    : null;

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '1080px',
        height: '1350px',
        backgroundColor: resolvedTheme.bg,
        backgroundImage: isCover && coverBg
          ? `linear-gradient(${isDark ? 'rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.90)' : 'rgba(247, 245, 240, 0.82), rgba(247, 245, 240, 0.94)'}), url(${coverBg})`
          : (resolvedTheme.bgGradient || undefined),
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: resolvedTheme.textColor,
        padding: '80px',
        fontFamily: 'Inter',
        boxSizing: 'border-box',
      },
      children: [
        // Top Header: High-Status Header with Clean 1:1 Logo Badge & Numbering
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderBottom: resolvedTheme.border,
              paddingBottom: '32px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                  },
                  children: [
                    ...(logoPlacement === 'TOP_LEFT' && logoBadge ? [logoBadge] : []),
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: '20px',
                                fontWeight: 700,
                                color: theme,
                                textTransform: 'uppercase',
                                letterSpacing: '2.5px',
                              },
                              children: slide.tagline,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: '15px',
                                fontWeight: 500,
                                color: resolvedTheme.subtleColor,
                                letterSpacing: '0.5px',
                              },
                              children: 'EXECUTIVE PLAYBOOK',
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: resolvedTheme.cardBg,
                          border: resolvedTheme.cardBorder,
                          borderRadius: '24px',
                          padding: '10px 24px',
                          fontSize: '22px',
                          fontWeight: 700,
                          color: resolvedTheme.bodyColor,
                          letterSpacing: '1px',
                        },
                        children: `${slide.slideNumber} / 5`,
                      },
                    },
                    ...(logoPlacement === 'TOP_RIGHT' && logoBadge ? [logoBadge] : []),
                  ],
                },
              },
            ],
          },
        },

        // Middle Section: Differentiated Layout (Slide 1 Cover vs Slide 2-5 Deep Dives)
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              flex: 1,
              marginTop: '48px',
              marginBottom: '48px',
              position: 'relative',
            },
            children: slide.slideNumber === 1
              ? [
                  // SLIDE 1: PUNCHY COVER POSTER (Agency Masterclass)
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px',
                        backgroundColor: resolvedTheme.cardBg,
                        border: resolvedTheme.cardBorder,
                        borderRadius: '32px',
                        padding: '52px 48px',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                            },
                            children: [
                              {
                                type: 'div',
                                props: {
                                  style: {
                                    display: 'flex',
                                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                                    border: '1px solid rgba(59, 130, 246, 0.35)',
                                    color: '#60A5FA',
                                    fontSize: '18px',
                                    fontWeight: 700,
                                    letterSpacing: '2px',
                                    padding: '8px 20px',
                                    borderRadius: '100px',
                                    textTransform: 'uppercase',
                                  },
                                  children: 'FOUNDER DEEP DIVE',
                                },
                              },
                              {
                                type: 'div',
                                props: {
                                  style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                    border: '1px solid rgba(16, 185, 129, 0.35)',
                                    color: '#34D399',
                                    fontSize: '18px',
                                    fontWeight: 700,
                                    letterSpacing: '1.5px',
                                    padding: '8px 20px',
                                    borderRadius: '100px',
                                    textTransform: 'uppercase',
                                  },
                                  children: [
                                    {
                                      type: 'div',
                                      props: {
                                        style: {
                                          display: 'flex',
                                          width: '10px',
                                          height: '10px',
                                          borderRadius: '5px',
                                          backgroundColor: '#34D399',
                                        },
                                      },
                                    },
                                    {
                                      type: 'span',
                                      props: {
                                        style: { display: 'flex' },
                                        children: proofPillText.replace(/^[●•⚡\s]+/, '') || 'HIGH LEVERAGE',
                                      },
                                    },
                                  ],
                                },
                              },
                            ],
                          },
                        },
                        // Headline with electric blue accent on the key punchy phrase
                        (() => {
                          const words = slide.headline.split(' ');
                          if (words.length >= 3) {
                            const splitIdx = Math.max(1, Math.floor(words.length * 0.5));
                            const firstHalf = words.slice(0, splitIdx).join(' ');
                            const accentHalf = words.slice(splitIdx).join(' ');
                            return {
                              type: 'div',
                              props: {
                                style: {
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  fontSize: `${Math.max(headlineSize, 58)}px`,
                                  fontWeight: 700,
                                  lineHeight: 1.25,
                                  letterSpacing: '-0.8px',
                                  marginTop: '8px',
                                },
                                children: [
                                  {
                                    type: 'span',
                                    props: {
                                      style: { display: 'flex', color: resolvedTheme.textColor, marginRight: '14px' },
                                      children: firstHalf,
                                    },
                                  },
                                  {
                                    type: 'span',
                                    props: {
                                      style: { display: 'flex', color: theme },
                                      children: accentHalf,
                                    },
                                  },
                                ],
                              },
                            };
                          }
                          return {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: `${Math.max(headlineSize, 58)}px`,
                                fontWeight: 700,
                                lineHeight: 1.25,
                                color: resolvedTheme.textColor,
                                letterSpacing: '-0.8px',
                                marginTop: '8px',
                              },
                              children: slide.headline,
                            },
                          };
                        })(),
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              width: '140px',
                              height: '4px',
                              backgroundColor: theme,
                              borderRadius: '2px',
                              marginTop: '4px',
                            },
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              fontSize: '30px',
                              fontWeight: 400,
                              lineHeight: 1.55,
                              color: resolvedTheme.bodyColor,
                              maxWidth: '880px',
                              marginTop: '12px',
                            },
                            children: slide.bodyText,
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              alignSelf: 'flex-start',
                              gap: '14px',
                              marginTop: '32px',
                              backgroundColor: resolvedTheme.pillBg,
                              border: `1px solid ${resolvedTheme.cardBorder}`,
                              borderRadius: '100px',
                              padding: '16px 32px',
                              color: resolvedTheme.accentColor,
                              fontSize: '22px',
                              fontWeight: 700,
                            },
                            children: [
                              {
                                type: 'span',
                                props: { style: { display: 'flex' }, children: 'Swipe to read the 5-step playbook' },
                              },
                              {
                                type: 'span',
                                props: { style: { display: 'flex', fontSize: '26px' }, children: '→' },
                              },
                            ],
                          },
                        },
                      ],
                    },
                  },
                ]
              : [
                // DIVERSE MULTI-LAYOUT AGENCY ARCHITECTURE
                // Slide 2: The Costly Trap (Alert/Warning Theme)
                // Slide 3: The Paradigm Shift (Old Way vs New Way Comparison Cards)
                // Slide 4: 3-Step Execution Blueprint / SOP
                // Slide 5: The Executive Takeaway & Save Callout
                (() => {
                  if (slide.slideNumber === 2) {
                    return {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '24px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.35)',
                                color: '#F87171',
                                fontSize: '18px',
                                fontWeight: 700,
                                letterSpacing: '2px',
                                padding: '8px 20px',
                                borderRadius: '100px',
                                alignSelf: 'flex-start',
                              },
                              children: 'THE COSTLY BREAKDOWN',
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: `${headlineSize}px`,
                                fontWeight: 700,
                                lineHeight: 1.25,
                                color: resolvedTheme.textColor,
                                letterSpacing: '-0.5px',
                              },
                              children: slide.headline,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                flexDirection: 'column',
                                backgroundColor: isDark ? 'rgba(239, 68, 68, 0.05)' : 'rgba(239, 68, 68, 0.08)',
                                border: isDark ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(239, 68, 68, 0.25)',
                                borderLeft: '6px solid #EF4444',
                                borderRadius: '16px',
                                padding: '28px 32px',
                                gap: '16px',
                              },
                              children: [
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      display: 'flex',
                                      fontSize: `${bodySize}px`,
                                      fontWeight: 400,
                                      lineHeight: 1.55,
                                      color: resolvedTheme.bodyColor,
                                    },
                                    children: slide.bodyText,
                                  },
                                },
                                ...(slide.bulletPoints && slide.bulletPoints.length > 0
                                  ? slide.bulletPoints.map((bp) => ({
                                      type: 'div',
                                      props: {
                                        style: {
                                          display: 'flex',
                                          alignItems: 'center',
                                          fontSize: '24px',
                                          color: isDark ? '#FCA5A5' : '#991B1B',
                                          lineHeight: 1.4,
                                        },
                                        children: [
                                          {
                                            type: 'span',
                                            props: {
                                              style: { display: 'flex', marginRight: '14px', fontWeight: 700 },
                                              children: '✕',
                                            },
                                          },
                                          {
                                            type: 'span',
                                            props: { style: { display: 'flex' }, children: bp },
                                          },
                                        ],
                                      },
                                    }))
                                  : []),
                              ],
                            },
                          },
                        ],
                      },
                    };
                  }

                  if (slide.slideNumber === 3) {
                    return {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '24px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                                border: '1px solid rgba(56, 189, 248, 0.35)',
                                color: '#38BDF8',
                                fontSize: '18px',
                                fontWeight: 700,
                                letterSpacing: '2px',
                                padding: '8px 20px',
                                borderRadius: '100px',
                                alignSelf: 'flex-start',
                              },
                              children: 'THE PARADIGM SHIFT',
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: `${headlineSize}px`,
                                fontWeight: 700,
                                lineHeight: 1.25,
                                color: resolvedTheme.textColor,
                                letterSpacing: '-0.5px',
                              },
                              children: slide.headline,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: `${bodySize}px`,
                                fontWeight: 400,
                                lineHeight: 1.55,
                                color: resolvedTheme.bodyColor,
                              },
                              children: slide.bodyText,
                            },
                          },
                          // Two comparison cards: Old Way vs New Mechanism
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                gap: '20px',
                                marginTop: '8px',
                              },
                              children: [
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      display: 'flex',
                                      flexDirection: 'column',
                                      flex: 1,
                                      backgroundColor: resolvedTheme.cardBg,
                                      border: resolvedTheme.cardBorder,
                                      borderRadius: '18px',
                                      padding: '24px',
                                      gap: '12px',
                                    },
                                    children: [
                                      {
                                        type: 'span',
                                        props: {
                                          style: { display: 'flex', color: resolvedTheme.subtleColor, fontSize: '16px', fontWeight: 700, letterSpacing: '1px' },
                                          children: 'OLD HABIT (FAILED)',
                                        },
                                      },
                                      {
                                        type: 'span',
                                        props: {
                                          style: { display: 'flex', color: resolvedTheme.bodyColor, fontSize: '22px', lineHeight: 1.4 },
                                          children: slide.bulletPoints?.[0] || 'Defaulting to standard industry assumptions and high friction.',
                                        },
                                      },
                                    ],
                                  },
                                },
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      display: 'flex',
                                      flexDirection: 'column',
                                      flex: 1,
                                      backgroundColor: 'rgba(16, 185, 129, 0.06)',
                                      border: '1px solid rgba(16, 185, 129, 0.3)',
                                      borderRadius: '18px',
                                      padding: '24px',
                                      gap: '12px',
                                    },
                                    children: [
                                      {
                                        type: 'span',
                                        props: {
                                          style: { display: 'flex', color: isDark ? '#34D399' : '#047857', fontSize: '16px', fontWeight: 700, letterSpacing: '1px' },
                                          children: 'NEW MECHANISM (WINNING)',
                                        },
                                      },
                                      {
                                        type: 'span',
                                        props: {
                                          style: { display: 'flex', color: isDark ? '#F1F5F9' : '#064E3B', fontSize: '22px', fontWeight: 600, lineHeight: 1.4 },
                                          children: slide.bulletPoints?.[1] || 'Asymmetric leverage: removing 80% of steps to 10x conversion.',
                                        },
                                      },
                                    ],
                                  },
                                },
                              ],
                            },
                          },
                        ],
                      },
                    };
                  }

                  if (slide.slideNumber === 4) {
                    return {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '24px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                                border: '1px solid rgba(99, 102, 241, 0.35)',
                                color: '#818CF8',
                                fontSize: '18px',
                                fontWeight: 700,
                                letterSpacing: '2px',
                                padding: '8px 20px',
                                borderRadius: '100px',
                                alignSelf: 'flex-start',
                              },
                              children: 'EXECUTION BLUEPRINT',
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                fontSize: `${headlineSize}px`,
                                fontWeight: 700,
                                lineHeight: 1.25,
                                color: resolvedTheme.textColor,
                                letterSpacing: '-0.5px',
                              },
                              children: slide.headline,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px',
                              },
                              children: (slide.bulletPoints && slide.bulletPoints.length > 0
                                ? slide.bulletPoints
                                : ['Step 1: Audit friction points', 'Step 2: Automate with dedicated workers', 'Step 3: Measure baseline vs velocity']
                              ).map((pt, pIdx) => ({
                                type: 'div',
                                props: {
                                  style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    backgroundColor: resolvedTheme.cardBg,
                                    border: resolvedTheme.cardBorder,
                                    borderRadius: '16px',
                                    padding: '20px 24px',
                                  },
                                  children: [
                                    {
                                      type: 'div',
                                      props: {
                                        style: {
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          width: '42px',
                                          height: '42px',
                                          borderRadius: '12px',
                                          backgroundColor: theme,
                                          color: '#FFFFFF',
                                          fontSize: '20px',
                                          fontWeight: 800,
                                          marginRight: '20px',
                                          flexShrink: 0,
                                        },
                                        children: `0${pIdx + 1}`,
                                      },
                                    },
                                    {
                                      type: 'span',
                                      props: {
                                        style: { display: 'flex', color: resolvedTheme.textColor, fontSize: '24px', fontWeight: 600, lineHeight: 1.45 },
                                        children: pt,
                                      },
                                    },
                                  ],
                                },
                              })),
                            },
                          },
                        ],
                      },
                    };
                  }

                  // Default / Slide 5: The Executive Rule & Bookmark Callout
                  return {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        gap: '24px',
                        padding: '20px 10px',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              backgroundColor: 'rgba(245, 158, 11, 0.12)',
                              border: '1px solid rgba(245, 158, 11, 0.35)',
                              color: '#FBBF24',
                              fontSize: '18px',
                              fontWeight: 700,
                              letterSpacing: '2px',
                              padding: '8px 20px',
                              borderRadius: '100px',
                            },
                            children: 'THE GOLDEN RULE',
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              fontSize: `${Math.max(headlineSize, 52)}px`,
                              fontWeight: 800,
                              lineHeight: 1.25,
                              color: resolvedTheme.textColor,
                              letterSpacing: '-0.8px',
                              maxWidth: '920px',
                            },
                            children: slide.headline,
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              backgroundColor: resolvedTheme.cardBg,
                              border: resolvedTheme.cardBorder,
                              borderRadius: '20px',
                              padding: '32px 40px',
                              fontSize: `${bodySize + 2}px`,
                              fontWeight: 500,
                              lineHeight: 1.6,
                              color: resolvedTheme.bodyColor,
                              maxWidth: '860px',
                            },
                            children: `"${slide.bodyText}"`,
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '12px',
                              marginTop: '20px',
                              backgroundColor: theme,
                              color: '#FFFFFF',
                              padding: '18px 36px',
                              borderRadius: '100px',
                              fontSize: '22px',
                              fontWeight: 700,
                              letterSpacing: '0.5px',
                            },
                            children: [
                              {
                                type: 'span',
                                props: {
                                  style: { display: 'flex' },
                                  children: (slide.callToAction || 'Save for Later Reference').replace(/[^\x20-\x7E]/g, '').trim(),
                                },
                              },
                              {
                                type: 'span',
                                props: {
                                  style: { display: 'flex', fontSize: '24px' },
                                  children: '📌',
                                },
                              },
                            ],
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              fontSize: '18px',
                              fontWeight: 500,
                              color: resolvedTheme.subtleColor,
                              marginTop: '8px',
                            },
                            children: '📌 Save this post to reference during your next sprint.',
                          },
                        },
                      ],
                    },
                  };
                })(),
                ],
          },
        },

        // Bottom Footer: Author Info, Branding & Save-Magnet Callout
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderTop: resolvedTheme.border,
              paddingTop: '28px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', alignItems: 'center', gap: '16px' },
                  children: [
                    ...(avatarDataUri
                      ? [
                          {
                            type: 'img',
                            props: {
                              src: avatarDataUri,
                              style: {
                                width: '52px',
                                height: '52px',
                                borderRadius: '26px',
                                objectFit: 'cover',
                                border: `2px solid ${resolvedTheme.border}`,
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                              },
                            },
                          },
                        ]
                      : [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '52px',
                                height: '52px',
                                borderRadius: '26px',
                                backgroundColor: theme,
                                color: '#FFFFFF',
                                fontSize: '22px',
                                fontWeight: 700,
                              },
                              children: carousel.authorName.charAt(0) || 'A',
                            },
                          },
                        ]),
                    {
                      type: 'div',
                      props: {
                        style: { display: 'flex', flexDirection: 'column' },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: { display: 'flex', fontSize: '24px', fontWeight: 700, color: resolvedTheme.textColor },
                              children: carousel.authorName,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: { display: 'flex', fontSize: '18px', color: resolvedTheme.subtleColor },
                              children: carousel.authorHandle,
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          backgroundColor: resolvedTheme.cardBg,
                          border: resolvedTheme.cardBorder,
                          borderRadius: '20px',
                          padding: '10px 22px',
                          fontSize: '18px',
                          fontWeight: 600,
                          color: resolvedTheme.bodyColor,
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                width: '8px',
                                height: '8px',
                                borderRadius: '4px',
                                backgroundColor: theme,
                              },
                            },
                          },
                          {
                            type: 'span',
                            props: {
                              style: { display: 'flex' },
                              children: slide.slideNumber === 5 ? 'Save Playbook' : 'Swipe →',
                            },
                          },
                        ],
                      },
                    },
                    ...(logoPlacement === 'BOTTOM_RIGHT' && logoBadge ? [logoBadge] : []),
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };
}

// ==============================================================================
// 5. Main Visual Engine Export: buildSaveMagnetCarousel()
// ==============================================================================
export async function buildSaveMagnetCarousel(
  rawCarouselData: unknown
): Promise<{ coverPng: Buffer; carouselPdf: Buffer; slidePngs: Buffer[] }> {
  // Validate schema strictly
  const carousel = CarouselSlidesSchema.parse(rawCarouselData);
  const { regular, bold } = loadFonts();

  const fontOptions = [
    {
      name: 'Inter',
      data: regular,
      weight: 400 as const,
      style: 'normal' as const,
    },
    {
      name: 'Inter',
      data: bold,
      weight: 700 as const,
      style: 'normal' as const,
    },
  ];

  const slidePngBuffers: Buffer[] = [];

  for (const slide of carousel.slides) {
    const element = buildSlideElement(slide, carousel);

    // 1. Satori renders to SVG
    // @ts-expect-error Satori accepts standard React/JSON element trees
    const svg = await satori(element, {
      width: 1080,
      height: 1350,
      fonts: fontOptions,
    });

    // 2. Resvg renders SVG to crisp 1080x1350 PNG
    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: 1080 },
    });
    const pngData = resvg.render();
    slidePngBuffers.push(Buffer.from(pngData.asPng()));
  }

  // Cover PNG (Slide 1) for Telegram & Web Preview
  const coverPng = slidePngBuffers[0];

  // 3. pdf-lib merges all 5 PNG slides into a single multi-page PDF document
  const pdfDoc = await PDFDocument.create();

  for (const pngBuf of slidePngBuffers) {
    const pngImage = await pdfDoc.embedPng(pngBuf);
    const page = pdfDoc.addPage([1080, 1350]);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: 1080,
      height: 1350,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const carouselPdf = Buffer.from(pdfBytes);

  return { coverPng, carouselPdf, slidePngs: slidePngBuffers };
}
