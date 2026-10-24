import fs from 'fs';
import path from 'path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { PDFDocument } from 'pdf-lib';
import { z } from 'zod';

// ==============================================================================
// 1. Zod Schema: Deterministic 5-Slide Structure with Strict Max Char Limits
// ==============================================================================
export const SlideContentSchema = z.object({
  slideNumber: z.number().min(1).max(5),
  tagline: z.string().max(40),
  headline: z.string().max(80),
  bodyText: z.string().max(280),
  bulletPoints: z.array(z.string().max(100)).max(4).optional(),
  callToAction: z.string().max(60).optional(),
});

export const CarouselSlidesSchema = z.object({
  title: z.string().max(100),
  authorName: z.string().max(50),
  authorHandle: z.string().max(40),
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0A66C2'), // Default LinkedIn Blue
  slides: z.array(SlideContentSchema).length(5), // Strictly 5 slides
});

export type CarouselData = z.infer<typeof CarouselSlidesSchema>;
export type SlideData = z.infer<typeof SlideContentSchema>;

// ==============================================================================
// 2. Module-Scope Font & Asset Caching (Never re-read from disk on every render)
// ==============================================================================
let cachedRegularFont: ArrayBuffer | null = null;
let cachedBoldFont: ArrayBuffer | null = null;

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
  const theme = carousel.themeColor;

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '1080px',
        height: '1350px',
        backgroundColor: '#0F172A', // Slate-900 enterprise dark background
        color: '#F8FAFC',
        padding: '80px',
        fontFamily: 'Inter',
        boxSizing: 'border-box',
      },
      children: [
        // Top Header: Tagline & Slide Number Badge
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderBottom: '2px solid rgba(255,255,255,0.1)',
              paddingBottom: '24px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: '24px',
                    fontWeight: 700,
                    color: theme,
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                  },
                  children: slide.tagline,
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderRadius: '20px',
                    padding: '8px 20px',
                    fontSize: '20px',
                    fontWeight: 600,
                    color: '#94A3B8',
                  },
                  children: `${slide.slideNumber} / 5`,
                },
              },
            ],
          },
        },

        // Middle Section: Headline & Body Text & Bullet Points
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              flex: 1,
              marginTop: '40px',
              marginBottom: '40px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontSize: `${headlineSize}px`,
                    fontWeight: 700,
                    lineHeight: 1.25,
                    marginBottom: '32px',
                    color: '#FFFFFF',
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
                    lineHeight: 1.5,
                    color: '#CBD5E1',
                    marginBottom: '24px',
                  },
                  children: slide.bodyText,
                },
              },
              ...(slide.bulletPoints && slide.bulletPoints.length > 0
                ? [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          marginTop: '16px',
                        },
                        children: slide.bulletPoints.map((point) => ({
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              fontSize: '26px',
                              color: '#E2E8F0',
                            },
                            children: [
                              {
                                type: 'span',
                                props: {
                                  style: {
                                    display: 'flex',
                                    color: theme,
                                    marginRight: '16px',
                                    fontWeight: 700,
                                  },
                                  children: '•',
                                },
                              },
                              {
                                type: 'span',
                                props: {
                                  style: { display: 'flex' },
                                  children: point,
                                },
                              },
                            ],
                          },
                        })),
                      },
                    },
                  ]
                : []),
              ...(slide.callToAction
                ? [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          marginTop: '36px',
                          backgroundColor: theme,
                          color: '#FFFFFF',
                          padding: '16px 32px',
                          borderRadius: '12px',
                          fontSize: '24px',
                          fontWeight: 700,
                          alignSelf: 'flex-start',
                        },
                        children: slide.callToAction,
                      },
                    },
                  ]
                : []),
            ],
          },
        },

        // Bottom Footer: Author Info & Branding
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderTop: '2px solid rgba(255,255,255,0.1)',
              paddingTop: '24px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', flexDirection: 'column' },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: { display: 'flex', fontSize: '24px', fontWeight: 700, color: '#FFFFFF' },
                        children: carousel.authorName,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: { display: 'flex', fontSize: '18px', color: '#64748B' },
                        children: carousel.authorHandle,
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
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#94A3B8',
                  },
                  children: 'Swipe →',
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
): Promise<{ coverPng: Buffer; carouselPdf: Buffer }> {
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

  // Cover PNG (Slide 1) for Telegram Preview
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

  return { coverPng, carouselPdf };
}
