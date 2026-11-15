import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieUserId = req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = userIdQuery || cookieUserId;
    const targetEmail = emailQuery || cookieEmail;

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({ where: { id: targetUserId } });
    }
    if (!user && targetEmail) {
      user = await prisma.user.findUnique({ where: { email: targetEmail } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    if (!user) {
      return NextResponse.json({ documents: [] });
    }

    const documents = await prisma.featureInput.findMany({
      where: {
        userId: user.id,
        sourceType: 'KNOWLEDGE_BASE',
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        sourceUrl: true,
        keyBenefits: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      documents,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const docId = url.searchParams.get('id');
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieUserId =
      req.cookies.get('voicespread_session_user_id')?.value ||
      req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail =
      req.cookies.get('voicespread_session_email')?.value ||
      req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = userIdQuery || cookieUserId;
    const targetEmail = emailQuery || cookieEmail;

    if (!docId) {
      return NextResponse.json({ error: 'Document ID required' }, { status: 400 });
    }

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({ where: { id: targetUserId } });
    }
    if (!user && targetEmail) {
      user = await prisma.user.findUnique({ where: { email: targetEmail } });
    }
    if (!user) {
      user = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } });
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }

    // 1. Identify target document to be deleted
    let targetDoc: { id: string; title: string } | null = null;
    if (docId !== 'all') {
      targetDoc = await prisma.featureInput.findFirst({
        where: {
          userId: user.id,
          sourceType: 'KNOWLEDGE_BASE',
          OR: [{ id: docId }, { title: docId }],
        },
        select: { id: true, title: true },
      });
    }

    // 2. Permanently delete from FeatureInput database table
    if (docId === 'all') {
      await prisma.featureInput.deleteMany({
        where: {
          userId: user.id,
          sourceType: 'KNOWLEDGE_BASE',
        },
      });
    } else {
      await prisma.featureInput.deleteMany({
        where: {
          userId: user.id,
          sourceType: 'KNOWLEDGE_BASE',
          OR: [{ id: docId }, { title: docId }],
        },
      });
    }

    // 3. Query all remaining active grounded knowledge documents
    const remainingDocs = await prisma.featureInput.findMany({
      where: { userId: user.id, sourceType: 'KNOWLEDGE_BASE' },
      select: { id: true, title: true, keyBenefits: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const knowledgeSummary = remainingDocs
      .map((d) => `[${d.title}]: ${d.keyBenefits.join('; ')}`)
      .join('\n');

    // 4. Clean and re-sync BrandBrain productContext so deleted document is NEVER used in post generation
    const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
    if (brain) {
      // Split on the first occurrence of knowledge base block to preserve original base company context
      let baseContext = (brain.productContext || '').split('[Knowledge Base Documents]:')[0].trim();

      // If a specific document was deleted, ensure no stray lines referencing its title or content remain in baseContext
      if (targetDoc?.title) {
        const titleLower = targetDoc.title.toLowerCase();
        baseContext = baseContext
          .split('\n')
          .filter((line) => !line.toLowerCase().includes(titleLower))
          .join('\n')
          .trim();
      }

      const updatedContext = remainingDocs.length > 0
        ? (baseContext ? `${baseContext}\n\n[Knowledge Base Documents]:\n${knowledgeSummary}` : `[Knowledge Base Documents]:\n${knowledgeSummary}`)
        : (baseContext || null);

      await prisma.brandBrain.update({
        where: { userId: user.id },
        data: { productContext: updatedContext ? updatedContext.slice(0, 5000) : null },
      });
    }

    return NextResponse.json({
      success: true,
      message: docId === 'all'
        ? 'All knowledge base documents deleted from database and purged from BrandBrain.'
        : `"${targetDoc?.title || docId}" permanently deleted from database and purged from BrandBrain.`,
      remainingCount: remainingDocs.length,
      remainingDocuments: remainingDocs,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

