import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateCarouselPdf } from '@/lib/carousel-pdf';

export const dynamic = 'force-dynamic';

/**
 * GET /api/posts/[postId]/pdf
 * Streams the 1080x1350 vector PDF carousel directly to the browser for in-page viewing or download.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            companyName: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const pdfBytes = await generateCarouselPdf(post);

    return new Response(pdfBytes as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="voicespread-carousel-${postId}.pdf"`,
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch (error: any) {
    console.error('[PDF Carousel Route Error]:', error);
    return NextResponse.json({ error: 'Failed to generate carousel PDF' }, { status: 500 });
  }
}
