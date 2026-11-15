import { NextRequest, NextResponse } from 'next/server';
import { pruneAbandonedDraftMedia } from '@/workers/storage-pruner';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/system/prune-abandoned
 *
 * 30-Day Abandoned Media Storage Pruner (Roadmap Group 3 Point 7).
 * Cleans heavy binary PDF/PNG files from untouched drafts older than 30 days
 * while preserving 100% of copy, version history, and slides JSON in PostgreSQL.
 */
export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required' }, { status: 401 });
  }

  try {
    let maxAgeDays = 30;
    try {
      const body = await req.json();
      if (typeof body.maxAgeDays === 'number' && body.maxAgeDays > 0) {
        maxAgeDays = body.maxAgeDays;
      }
    } catch {}

    const result = await pruneAbandonedDraftMedia(maxAgeDays);

    return NextResponse.json({
      success: true,
      message: `Pruned ${result.draftsCleaned} abandoned draft assets, freeing an estimated ~${result.freedMegabytesEstimate} MB while preserving 100% of text and metadata in PostgreSQL.`,
      result,
    });
  } catch (err: any) {
    console.error('[Admin Prune Abandoned Media Error]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Storage pruning failed' },
      { status: 500 }
    );
  }
}
