import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { buildSaveMagnetCarousel, CarouselData } from '@/lib/visual-engine';
import { getSatoriTheme } from '@/lib/constants/satori-themes';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const body = await req.json();
    const { themeId, logoPlacement } = body;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            name: true,
            companyLogoUrl: true,
            logoPlacement: true,
            brandBrain: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Enforce multi-tenant authorization
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    if (!cookieUserId && !cookieEmail) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Authentication required to re-render carousel.' }, { status: 401 });
    }

    if (post.userId !== cookieUserId) {
      const sessionUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(cookieUserId ? [{ id: cookieUserId }] : []),
            ...(cookieEmail ? [{ email: cookieEmail }] : []),
          ],
        },
      });
      if (!sessionUser || (sessionUser.id !== post.userId && sessionUser.role !== 'SUPER_ADMIN')) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You do not have permission to modify this post.' }, { status: 403 });
      }
    }

    const resolvedSlides = (post.carouselSlides as any) || [
      { slideNumber: 1, tagline: 'EXECUTIVE PLAYBOOK', headline: 'Strategic Blueprint', bodyText: 'Execution framework' },
      { slideNumber: 2, tagline: 'THE BOTTLENECK', headline: 'The Status Quo Trap', bodyText: 'Common founder mistakes' },
      { slideNumber: 3, tagline: 'THE SOLUTION', headline: 'Operational Shift', bodyText: 'Pragmatic architecture' },
      { slideNumber: 4, tagline: 'THE METRICS', headline: 'Empirical Results', bodyText: 'Verified benchmarks' },
      { slideNumber: 5, tagline: 'THE TAKEAWAY', headline: 'Bookmark SOP', bodyText: 'Save for later sprints', callToAction: 'Save Blueprint' },
    ];

    const selectedTheme = themeId ? getSatoriTheme(themeId) : null;
    const resolvedThemeColor = selectedTheme?.accentColor || '#0A66C2';
    const effectiveLogoPlacement = logoPlacement || post.user.logoPlacement || 'TOP_LEFT';
    const effectiveLogoUrl = post.user.companyLogoUrl || undefined;

    const carouselData: CarouselData = {
      title: post.user.brandBrain?.headline || 'Founder Execution Playbook',
      authorName: post.user.name || 'Founder',
      authorHandle: '@founder',
      themeId: themeId || undefined,
      themeColor: resolvedThemeColor,
      companyLogoUrl: effectiveLogoUrl,
      logoPlacement: effectiveLogoPlacement as any,
      slides: resolvedSlides,
    };

    // Render Satori 1080x1350 PNG slides
    const { slidePngs, carouselPdf } = await buildSaveMagnetCarousel(carouselData);

    // Save PNG slides and PDF locally in public/generated-tests/
    const publicOutputDir = path.join(process.cwd(), 'public', 'generated-tests');
    if (!fs.existsSync(publicOutputDir)) {
      fs.mkdirSync(publicOutputDir, { recursive: true });
    }

    const slideImageUrls: string[] = [];
    slidePngs.forEach((slideBuf, idx) => {
      const slideFileName = `${postId}_slide_${idx + 1}_${Date.now()}.png`;
      fs.writeFileSync(path.join(publicOutputDir, slideFileName), slideBuf);
      slideImageUrls.push(`/generated-tests/${slideFileName}`);
    });

    const pdfFileName = `${postId}_carousel_${Date.now()}.pdf`;
    fs.writeFileSync(path.join(publicOutputDir, pdfFileName), carouselPdf);
    const publishPdfUrl = `/generated-tests/${pdfFileName}`;

    // Update post record in DB
    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        previewImageUrl: slideImageUrls[0],
        publishMediaUrl: publishPdfUrl,
      },
    });

    return NextResponse.json({
      success: true,
      previewImageUrl: slideImageUrls[0],
      publishMediaUrl: publishPdfUrl,
      slideImages: slideImageUrls,
      post: updatedPost,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Theme reroll error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

