import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    const targetUserId = userIdQuery || cookieUserId;
    const targetEmail = emailQuery || cookieEmail;

    let user = null;
    if (targetUserId) {
      user = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, autopilotConfig: true },
      });
    }

    if (!user && targetEmail) {
      user = await prisma.user.findUnique({
        where: { email: targetEmail },
        select: { id: true, autopilotConfig: true },
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        orderBy: { updatedAt: 'desc' },
        select: { id: true, autopilotConfig: true },
      });
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      config: user.autopilotConfig || {
        enabled: false,
        operatingMode: 'VOICE_TAKES',
        approvalMode: 'HIL',
        cadence: 'MON_WED_FRI',
        scheduleTime: '07:00',
        publishTime: '09:30',
        timezone: 'UTC',
        minQualityScore: 8.0,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId') || body.userId;
    const emailQuery = url.searchParams.get('email') || body.email;
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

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
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { userId, email, ...configData } = body;
    // Strictly clamp minQualityScore between 5.0 and 8.0 to protect against infinite generation loops
    if (configData.minQualityScore !== undefined) {
      configData.minQualityScore = Math.min(8.0, Math.max(5.0, Number(configData.minQualityScore) || 8.0));
    }
    const companyOrgId = (configData as any)?.companyEngine?.orgId || (configData as any)?.orgId || (configData as any)?.linkedinOrgId;
    const companyOrgName = (configData as any)?.companyEngine?.orgName || (configData as any)?.linkedinOrgName;
    const operatingMode = (configData as any)?.operatingMode;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        autopilotConfig: configData,
      },
    });

    if (companyOrgId !== undefined || companyOrgName !== undefined || operatingMode !== undefined) {
      try {
        await prisma.$executeRawUnsafe(
          `UPDATE "User" SET "linkedinOrgId" = $1, "linkedinOrgName" = $2, "linkedinTargetMode" = $3 WHERE "id" = $4`,
          companyOrgId ? String(companyOrgId).trim() : null,
          companyOrgName ? String(companyOrgName).trim() : null,
          operatingMode === 'DUAL_ENGINE' ? 'DUAL_ENGINE' : 'PERSONAL',
          user.id
        );
      } catch (rawErr) {
        // Safely ignored if database columns are missing
      }
    }

    return NextResponse.json({
      success: true,
      config: updatedUser.autopilotConfig,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

