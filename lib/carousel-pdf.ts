import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

interface SlideData {
  slideNumber?: number;
  tagline?: string;
  headline?: string;
  bodyText?: string;
  bulletPoints?: string[];
  callToAction?: string;
}

interface PostForPdf {
  id: string;
  finalText?: string;
  carouselSlides?: {
    title?: string;
    authorName?: string;
    authorHandle?: string;
    companyName?: string;
    themeColor?: string;
    slides?: SlideData[];
  } | any;
  user?: {
    name?: string | null;
    companyName?: string | null;
  } | null;
}

/**
 * Wraps text into lines that fit within a maximum pixel width in pdf-lib.
 */
function sanitizePdfText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[➔➜➝➞→]/g, '->')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ')
    .trim();
}

function wrapText(text: string, maxWidth: number, font: any, fontSize: number): string[] {
  if (!text) return [];
  const clean = sanitizePdfText(text);
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Deterministic Vector 1080x1350 PDF Carousel Builder.
 * Produces crisp, publication-grade multi-page LinkedIn document carousels with zero external font file dependencies.
 */
export async function generateCarouselPdf(post: PostForPdf): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let rawSlides: SlideData[] = [];
  if (Array.isArray(post.carouselSlides)) {
    rawSlides = post.carouselSlides;
  } else if (post.carouselSlides && Array.isArray((post.carouselSlides as any).slides)) {
    rawSlides = (post.carouselSlides as any).slides;
  } else if (typeof post.carouselSlides === 'string') {
    try {
      const parsed = JSON.parse(post.carouselSlides);
      rawSlides = Array.isArray(parsed) ? parsed : (parsed.slides || []);
    } catch {
      rawSlides = [];
    }
  }

  const authorName = post.user?.name || post.carouselSlides?.authorName || 'Founder';
  const companyName = post.user?.companyName || post.carouselSlides?.companyName || 'VoiceSpread';
  const postHeadline = post.finalText ? post.finalText.split('\n')[0] : 'Autonomous Founder Brief';

  // Use actual drafted/edited slides if present; only fallback to structured defaults if none exist
  const slides: SlideData[] = rawSlides.length > 0
    ? rawSlides.slice(0, 10) // Respect creator slides up to 10-slide LinkedIn optimum
    : [
        {
          slideNumber: 1,
          tagline: 'THE SHIFT',
          headline: postHeadline,
          bodyText: post.finalText ? post.finalText.slice(0, 160) : 'High-conviction executive insights.',
        },
        ...Array.from({ length: 4 }).map((_, i) => ({
          slideNumber: i + 2,
          tagline: `PILLAR ${i + 1}`,
          headline: `Tactical Execution Framework #${i + 1}`,
          bodyText: 'Empirical data and architectural decisions for founder-led category distribution.',
        })),
      ];

  const totalPages = slides.length;

  for (let idx = 0; idx < totalPages; idx++) {
    const slide = slides[idx];
    const isCover = idx === 0;
    const page = pdfDoc.addPage([1080, 1350]);

    // 1. Slide Canvas Background
    if (isCover) {
      // Midnight Obsidian / Navy Cover
      page.drawRectangle({
        x: 0,
        y: 0,
        width: 1080,
        height: 1350,
        color: rgb(0.04, 0.07, 0.12), // #0A121F
      });
      // Top accent gradient bar
      page.drawRectangle({
        x: 0,
        y: 1338,
        width: 1080,
        height: 12,
        color: rgb(0.15, 0.45, 0.95), // Vibrant Blue
      });
    } else {
      // Dark Slate Inner Slide
      page.drawRectangle({
        x: 0,
        y: 0,
        width: 1080,
        height: 1350,
        color: rgb(0.06, 0.09, 0.14), // #0F1724
      });
      // Subtle top border
      page.drawRectangle({
        x: 0,
        y: 1344,
        width: 1080,
        height: 6,
        color: rgb(0.12, 0.22, 0.38),
      });
    }

    // 2. Header Bar: Tagline & Author/Company Stamp
    const tagline = sanitizePdfText(slide.tagline || (isCover ? 'THE EXECUTIVE BRIEF' : `STEP ${idx + 1}`)).toUpperCase();
    page.drawText(tagline, {
      x: 90,
      y: 1230,
      size: 22,
      font: fontBold,
      color: rgb(0.24, 0.60, 0.98), // Bright Blue
    });

    const headerStamp = sanitizePdfText(`${authorName} • ${companyName}`);
    const stampWidth = fontRegular.widthOfTextAtSize(headerStamp, 18);
    page.drawText(headerStamp, {
      x: 1080 - 90 - stampWidth,
      y: 1230,
      size: 18,
      font: fontRegular,
      color: rgb(0.58, 0.64, 0.72),
    });

    // Subtle divider
    page.drawLine({
      start: { x: 90, y: 1205 },
      end: { x: 990, y: 1205 },
      thickness: 1.5,
      color: rgb(0.18, 0.25, 0.36),
    });

    // 3. Main Headline
    const headlineText = slide.headline || (isCover ? postHeadline : `Key Insight #${idx + 1}`);
    const headlineFontSize = isCover ? 50 : 44;
    const headlineLines = wrapText(headlineText, 900, fontBold, headlineFontSize);

    let cursorY = 1130;
    for (const line of headlineLines.slice(0, 4)) {
      page.drawText(line, {
        x: 90,
        y: cursorY,
        size: headlineFontSize,
        font: fontBold,
        color: rgb(0.98, 0.99, 1.0),
      });
      cursorY -= headlineFontSize * 1.25;
    }

    cursorY -= 30;

    // 4. Body Copy / Bullets
    const bodyCopy = slide.bodyText || '';
    if (bodyCopy) {
      const bodyFontSize = 26;
      const bodyLines = wrapText(bodyCopy, 900, fontRegular, bodyFontSize);

      for (const line of bodyLines.slice(0, 5)) {
        page.drawText(line, {
          x: 90,
          y: cursorY,
          size: bodyFontSize,
          font: fontRegular,
          color: rgb(0.80, 0.84, 0.90),
        });
        cursorY -= bodyFontSize * 1.45;
      }
    }

    if (slide.bulletPoints && Array.isArray(slide.bulletPoints) && slide.bulletPoints.length > 0) {
      cursorY -= 15;
      const bulletFontSize = 24;
      for (const bp of slide.bulletPoints.slice(0, 4)) {
        const bulletLines = wrapText(`->  ${bp}`, 880, fontRegular, bulletFontSize);
        for (const bl of bulletLines) {
          page.drawText(bl, {
            x: 105,
            y: cursorY,
            size: bulletFontSize,
            font: fontRegular,
            color: rgb(0.70, 0.78, 0.92),
          });
          cursorY -= bulletFontSize * 1.4;
        }
        cursorY -= 8;
      }
    }

    // 5. Cover Call-to-Action or Slide Number Callout
    if (isCover) {
      page.drawRectangle({
        x: 90,
        y: 220,
        width: 320,
        height: 60,
        color: rgb(0.10, 0.25, 0.55),
      });
      page.drawText('SWIPE FOR BREAKDOWN >>', {
        x: 115,
        y: 242,
        size: 18,
        font: fontBold,
        color: rgb(0.85, 0.95, 1.0),
      });
    }

    // 6. Bottom Footer Bar
    page.drawLine({
      start: { x: 90, y: 130 },
      end: { x: 990, y: 130 },
      thickness: 1.5,
      color: rgb(0.18, 0.25, 0.36),
    });

    // Slide Counter: "01 / 05"
    const slideNumberStr = `${String(idx + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
    page.drawText(slideNumberStr, {
      x: 90,
      y: 90,
      size: 20,
      font: fontBold,
      color: rgb(0.24, 0.60, 0.98),
    });

    // Verification Watermark
    const watermarkText = 'VoiceSpread • 1080×1350 High-Dwell Carousel';
    const watermarkWidth = fontRegular.widthOfTextAtSize(watermarkText, 17);
    page.drawText(watermarkText, {
      x: 1080 - 90 - watermarkWidth,
      y: 92,
      size: 17,
      font: fontRegular,
      color: rgb(0.48, 0.54, 0.62),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}
