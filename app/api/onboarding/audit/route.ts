import { NextRequest, NextResponse } from 'next/server';
import { auditLinkedInProfileAndHeadline } from '@/app/actions/onboarding';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { currentHeadline, targetAudience, bioSummary } = await req.json();
    const result = await auditLinkedInProfileAndHeadline(currentHeadline, targetAudience, bioSummary);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
