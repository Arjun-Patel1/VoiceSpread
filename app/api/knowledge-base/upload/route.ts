import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseDocumentBuffer } from '@/lib/document-parser';
import { executeWithGeminiFallback } from '@/lib/ai-providers';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const userIdInput = formData.get('userId') as string | null;
    const emailInput = formData.get('email') as string | null;

    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = userIdInput || cookieUserId;
    const targetEmail = emailInput || cookieEmail;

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
      return NextResponse.json({ error: 'User not found. Please log in first.' }, { status: 401 });
    }

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({
        error: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum allowed limit of 10MB.`,
      }, { status: 400 });
    }

    const filename = file.name || 'document.txt';
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse document text
    const extractedText = await parseDocumentBuffer(buffer, filename, file.type);

    if (!extractedText || extractedText.trim().length < 20) {
      return NextResponse.json({
        error: 'Unable to extract text from this document. Please ensure the file is not password-protected, encrypted, or a scanned image PDF without OCR.',
      }, { status: 422 });
    }

    // Extract core takeaways and mechanisms using Gemini / heuristic
    let keyBenefits: string[] = [];
    try {
      const summaryPrompt = `Analyze this technical company/product document and extract 3 to 5 dense, high-signal bullet points capturing:
1. Core technical mechanism or architecture
2. Empirical metrics, performance gains, or conversion rates
3. Customer pain point solved or competitive differentiation

Document Title: ${filename}
Document Text Sample:
${extractedText.slice(0, 4500)}

Output valid JSON only:
{"keyBenefits": ["point 1", "point 2", "point 3"]}`;

      const aiResult = await executeWithGeminiFallback(async (ai) => {
        const res = await ai.models.generateContent({
          model: 'gemini-2.5-flash-lite',
          contents: summaryPrompt,
        });
        const clean = (res.text || '').replace(/```json|```/g, '').trim();
        return JSON.parse(clean);
      });

      if (Array.isArray(aiResult?.keyBenefits)) {
        keyBenefits = aiResult.keyBenefits.map((b: any) => String(b).trim()).filter(Boolean);
      }
    } catch (err) {
      console.warn('[Knowledge Base] AI summary extraction fallback to heuristic:', err);
      // Heuristic extraction: first 3 informative sentences
      const sentences = extractedText
        .split(/(?<=[.?!])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 30 && s.length < 180)
        .slice(0, 4);
      keyBenefits = sentences.length > 0 ? sentences : [`Contextual knowledge extracted from ${filename}`];
    }

    const sizeFormatted = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    // Save into FeatureInput with sourceType: 'KNOWLEDGE_BASE'
    const record = await prisma.featureInput.create({
      data: {
        userId: user.id,
        sourceType: 'KNOWLEDGE_BASE',
        title: filename,
        rawContent: extractedText.slice(0, 25000), // Store up to 25k chars dense text
        sourceUrl: `${file.type || 'file'} • ${sizeFormatted}`,
        status: 'READY',
        keyBenefits,
      },
    });

    // Synchronize and enrich BrandBrain productContext
    const allKnowledgeDocs = await prisma.featureInput.findMany({
      where: { userId: user.id, sourceType: 'KNOWLEDGE_BASE' },
      select: { title: true, keyBenefits: true },
      take: 10,
    });

    const knowledgeSummary = allKnowledgeDocs
      .map((d) => `[${d.title}]: ${d.keyBenefits.join('; ')}`)
      .join('\n');

    const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
    if (brain) {
      const baseContext = (brain.productContext || '').split('[Knowledge Base Documents]:')[0].trim();
      const updatedContext = baseContext
        ? `${baseContext}\n\n[Knowledge Base Documents]:\n${knowledgeSummary}`
        : `[Knowledge Base Documents]:\n${knowledgeSummary}`;
      await prisma.brandBrain.update({
        where: { userId: user.id },
        data: { productContext: updatedContext.slice(0, 5000) },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully ingested "${filename}" into your Knowledge Base!`,
      document: {
        id: record.id,
        title: record.title,
        size: sizeFormatted,
        keyBenefits: record.keyBenefits,
        createdAt: record.createdAt,
      },
      featureInput: record,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Knowledge Base Upload Error]:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

