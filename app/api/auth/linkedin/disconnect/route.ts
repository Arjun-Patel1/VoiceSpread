import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/linkedin/disconnect
 * Safely unlinks the LinkedIn OAuth token and member ID from the active user.
 */
export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // empty body is acceptable
    }

    let targetUserId = body.userId;
    if (!targetUserId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      targetUserId = user.id;
    }

    await prisma.user.update({
      where: { id: targetUserId },
      data: {
        linkedinMemberId: null,
        linkedinAccessToken: null,
        linkedinTokenExpiry: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'LinkedIn account disconnected successfully.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

