import { NextRequest, NextResponse } from 'next/server';
import { auditLinkedInProfileAndHeadline } from '@/app/actions/onboarding';

export async function POST(req: NextRequest) {
  try {
    const { currentHeadline, targetAudience, bioSummary, websiteUrl, blogUrl, pastPostsSample } = await req.json();
    const result = await auditLinkedInProfileAndHeadline(
      currentHeadline,
      targetAudience,
      bioSummary,
      websiteUrl,
      blogUrl,
      pastPostsSample
    );
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
