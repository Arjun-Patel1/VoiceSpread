import fs from 'fs';
import path from 'path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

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
      const dummy = new ArrayBuffer(8);
      cachedRegularFont = dummy;
      cachedBoldFont = dummy;
    }
  }

  return { regular: cachedRegularFont, bold: cachedBoldFont };
}

export interface XTerminalCardParams {
  headline: string;
  subtext: string;
  tagline?: string;
  authorHandle?: string;
  points?: Array<{ label: string; text: string; isPositive?: boolean }>;
}

/**
 * Builds an agency-grade 16:9 (1200x675) Satori card for X (Twitter).
 * Strictly avoids timeline feed cropping with an Obsidian Terminal dark design.
 */
export function buildXTerminalCardElement(params: XTerminalCardParams) {
  const { headline, subtext, tagline = 'PRODUCTION ARCHITECTURE', authorHandle = '@founder', points } = params;

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '1200px',
        height: '675px', // Standard 16:9 timeline ratio
        backgroundColor: '#090D16',
        color: '#F8FAFC',
        padding: '52px',
        fontFamily: 'Inter',
        boxSizing: 'border-box',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(56, 189, 248, 0.08) 0%, transparent 40%)',
      },
      children: [
        // Top Bar: Mac Terminal Controls + Category Pill
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '20px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', gap: '10px' },
                  children: [
                    { type: 'div', props: { style: { width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#EF4444' } } },
                    { type: 'div', props: { style: { width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#F59E0B' } } },
                    { type: 'div', props: { style: { width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#10B981' } } },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    color: '#38BDF8',
                    fontWeight: 700,
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                    backgroundColor: 'rgba(56, 189, 248, 0.12)',
                    border: '1px solid rgba(56, 189, 248, 0.28)',
                    borderRadius: '100px',
                    padding: '6px 18px',
                  },
                  children: tagline,
                },
              },
            ],
          },
        },

        // Middle Section: Headline, Subtext, & Optional Comparison Points
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              flex: 1,
              justifyContent: 'center',
              paddingTop: '20px',
              paddingBottom: '20px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: headline.length > 50 ? '38px' : '44px',
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: '#FFFFFF',
                    letterSpacing: '-0.5px',
                  },
                  children: headline,
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: '20px',
                    color: '#94A3B8',
                    lineHeight: 1.45,
                  },
                  children: subtext,
                },
              },
              // Comparison or Key Pillars Row
              ...(points && points.length > 0
                ? [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          gap: '16px',
                          marginTop: '8px',
                        },
                        children: points.slice(0, 2).map((pt) => ({
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              flexDirection: 'column',
                              flex: 1,
                              backgroundColor: pt.isPositive ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                              border: `1px solid ${pt.isPositive ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
                              borderRadius: '16px',
                              padding: '16px 20px',
                            },
                            children: [
                              {
                                type: 'div',
                                props: {
                                  style: {
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    letterSpacing: '1px',
                                    color: pt.isPositive ? '#34D399' : '#F87171',
                                    textTransform: 'uppercase',
                                    marginBottom: '4px',
                                  },
                                  children: pt.label,
                                },
                              },
                              {
                                type: 'div',
                                props: {
                                  style: { fontSize: '15px', color: '#E2E8F0', lineHeight: 1.4 },
                                  children: pt.text,
                                },
                              },
                            ],
                          },
                        })),
                      },
                    },
                  ]
                : []),
            ],
          },
        },

        // Footer Bar: Handle & Authenticity Stamp
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '18px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: '16px',
                    color: '#64748B',
                    fontWeight: 600,
                  },
                  children: authorHandle,
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    color: '#38BDF8',
                    fontWeight: 700,
                    letterSpacing: '1px',
                  },
                  children: '⚡ VOICESPREAD VERIFIED SOP',
                },
              },
            ],
          },
        },
      ],
    },
  };
}

/**
 * Renders an X-native 16:9 PNG buffer (1200x675) using Satori and Resvg.
 */
export async function renderXTerminalCardPng(params: XTerminalCardParams): Promise<Buffer> {
  const { regular, bold } = loadFonts();

  const fontOptions = [
    { name: 'Inter', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Inter', data: bold, weight: 700 as const, style: 'normal' as const },
  ];

  const element = buildXTerminalCardElement(params);

  // @ts-expect-error Satori accepts standard React/JSON element trees
  const svg = await satori(element, {
    width: 1200,
    height: 675,
    fonts: fontOptions,
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });

  const pngData = resvg.render();
  return pngData.asPng();
}

