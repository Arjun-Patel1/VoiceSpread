import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { completeFounderOnboarding } from '@/app/actions/onboarding';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // In dummy mode or initial run, use or create demo founder
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'founder@example.com',
          name: 'Demo Founder',
        },
      });
    }

    const result = await completeFounderOnboarding({
      userId: user.id,
      headline: body.headline,
      targetAudience: body.targetAudience,
      corePillars: body.corePillars,
      toneKeywords: body.toneKeywords,
      contrarianBeliefs: body.contrarianBeliefs,
      founderVoiceTake: body.founderVoiceTake,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
