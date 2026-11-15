import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkUserGenerationLimit } from '@/lib/tier-limits';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    let sessionUser = null;
    if (cookieUserId) {
      sessionUser = await prisma.user.findUnique({ where: { id: cookieUserId } });
    }
    if (!sessionUser && cookieEmail) {
      sessionUser = await prisma.user.findUnique({ where: { email: cookieEmail } });
    }
    if (!sessionUser && userIdQuery) {
      sessionUser = await prisma.user.findUnique({ where: { id: userIdQuery } });
    }
    if (!sessionUser && emailQuery) {
      sessionUser = await prisma.user.findUnique({ where: { email: emailQuery } });
    }

    if (!sessionUser || sessionUser.isDeleted) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'No active authenticated session found.' },
        { status: 401 }
      );
    }

    let targetUser = sessionUser;
    if (userIdQuery && userIdQuery !== sessionUser.id) {
      // Enforce strict multi-tenant isolation: Only SUPER_ADMIN can inspect other tenants' posts
      if (sessionUser.role !== 'SUPER_ADMIN') {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Access denied: You cannot view posts belonging to another user.' },
          { status: 403 }
        );
      }
      const requestedUser = await prisma.user.findUnique({ where: { id: userIdQuery } });
      if (!requestedUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      targetUser = requestedUser;
    }

    const quota = await checkUserGenerationLimit(targetUser.id, targetUser.tier || 'TRIAL');

    const [queue, scheduled, published] = await Promise.all([
      // Pending review or draft
      prisma.post.findMany({
        where: {
          userId: targetUser.id,
          status: { in: ['PENDING_APPROVAL', 'DRAFT'] },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),

      // Approved / Scheduled for future upload
      prisma.post.findMany({
        where: {
          userId: targetUser.id,
          status: { in: ['APPROVED', 'PUBLISHING'] },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 20,
      }),

      // Successfully published
      prisma.post.findMany({
        where: {
          userId: targetUser.id,
          status: 'PUBLISHED',
        },
        orderBy: { publishedAt: 'desc' },
        take: 20,
      }),
    ]);

    // Enrich posts with dual-engine fields from database (resilient to Prisma Client generation state)
    const postIds = [...queue, ...scheduled, ...published].map((p) => p.id);
    const metaMap = new Map<string, any>();
    if (postIds.length > 0) {
      try {
        const idListSql = postIds.map((id) => `'${id.replace(/'/g, "''")}'`).join(',');
        const rawRows: any[] = await prisma.$queryRawUnsafe(`
          SELECT "id", "linkedinTargetType", "targetPersona", "linkedinOrgId", "linkedinOrgPostUrn"
          FROM "Post"
          WHERE "id" IN (${idListSql})
        `);
        rawRows.forEach((r) => metaMap.set(r.id, r));
      } catch (rawErr) {
        // Fallback gracefully if raw query fails
      }
    }

    const enrichPost = (p: any) => {
      const extra = metaMap.get(p.id) || {};
      return {
        ...p,
        linkedinTargetType: extra.linkedinTargetType || p.linkedinTargetType || 'PERSONAL',
        targetPersona: extra.targetPersona || p.targetPersona || (extra.linkedinTargetType === 'ORGANIZATION' ? (targetUser.companyName || 'Company') : (targetUser.name || 'Personal')),
        linkedinOrgId: extra.linkedinOrgId || p.linkedinOrgId || null,
        linkedinOrgPostUrn: extra.linkedinOrgPostUrn || p.linkedinOrgPostUrn || null,
      };
    };

    return NextResponse.json({
      success: true,
      quota,
      queue: queue.map(enrichPost),
      scheduled: scheduled.map(enrichPost),
      published: published.map(enrichPost),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

