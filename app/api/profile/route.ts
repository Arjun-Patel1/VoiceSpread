import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getHolidaysForRegion, FestiveHoliday } from '@/lib/festive-engine';

/**
 * GET /api/profile
 * Returns the current authenticated/demo user's full profile, BrandBrain, and festive calendar.
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userIdQuery = url.searchParams.get('userId');
    const emailQuery = url.searchParams.get('email');
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;

    let sessionUser = null;
    if (cookieUserId) {
      sessionUser = await prisma.user.findUnique({
        where: { id: cookieUserId },
        include: { brandBrain: true, milestones: true, featureInputs: { orderBy: { createdAt: 'desc' }, take: 10 } },
      });
    }
    if (!sessionUser && cookieEmail) {
      sessionUser = await prisma.user.findUnique({
        where: { email: cookieEmail },
        include: { brandBrain: true, milestones: true, featureInputs: { orderBy: { createdAt: 'desc' }, take: 10 } },
      });
    }
    if (!sessionUser && userIdQuery) {
      sessionUser = await prisma.user.findUnique({
        where: { id: userIdQuery },
        include: { brandBrain: true, milestones: true, featureInputs: { orderBy: { createdAt: 'desc' }, take: 10 } },
      });
    }
    if (!sessionUser && emailQuery) {
      sessionUser = await prisma.user.findUnique({
        where: { email: emailQuery },
        include: { brandBrain: true, milestones: true, featureInputs: { orderBy: { createdAt: 'desc' }, take: 10 } },
      });
    }

    if (!sessionUser || sessionUser.isDeleted) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: sessionUser?.isDeleted ? 'This account has been deleted.' : 'No active session found. Please sign in.' },
        { status: 401 }
      );
    }

    let user = sessionUser;
    if (userIdQuery && userIdQuery !== sessionUser.id) {
      if (sessionUser.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Access denied: You cannot view another user profile.' }, { status: 403 });
      }
      const requested = await prisma.user.findUnique({
        where: { id: userIdQuery },
        include: { brandBrain: true, milestones: true, featureInputs: { orderBy: { createdAt: 'desc' }, take: 10 } },
      });
      if (!requested || requested.isDeleted) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      user = requested;
    }

    const brandBrain = user.brandBrain;
    const targetCountry = (brandBrain as any)?.targetCountry || (user as any)?.targetCountry || 'GLOBAL';
    const festiveHolidays = (brandBrain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);

    let linkedinDaysRemaining: number | null = null;
    let linkedinStatus: 'CONNECTED' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_CONNECTED' = 'NOT_CONNECTED';

    if (user.linkedinMemberId && user.linkedinAccessToken) {
      if (user.linkedinTokenExpiry) {
        const diffMs = new Date(user.linkedinTokenExpiry).getTime() - Date.now();
        linkedinDaysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        if (linkedinDaysRemaining <= 0) {
          linkedinStatus = 'EXPIRED';
        } else if (linkedinDaysRemaining <= 5) {
          linkedinStatus = 'EXPIRING_SOON';
        } else {
          linkedinStatus = 'CONNECTED';
        }
      } else {
        linkedinStatus = 'CONNECTED';
        linkedinDaysRemaining = 60;
      }
    }

    // Ensure unpaired user always has an active, valid telegramPairCode
    let telegramPairCode = user.telegramPairCode;
    if (!user.telegramChatId && (!telegramPairCode || (user.telegramPairExpiry && user.telegramPairExpiry < new Date()))) {
      const crypto = await import('crypto');
      telegramPairCode = crypto.randomBytes(16).toString('hex');
      const expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days valid
      await prisma.user.update({
        where: { id: user.id },
        data: {
          telegramPairCode,
          telegramPairExpiry: expiry,
        },
      });
    }

    const botUsername = (process.env.TELEGRAM_BOT_USERNAME || 'Vokvelo_bot').replace(/^@/, '');
    const telegramDeepLink = telegramPairCode
      ? `https://t.me/${botUsername}?start=${telegramPairCode}`
      : `https://t.me/${botUsername}`;

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username || null,
        phoneNumber: user.phoneNumber || null,
        avatarUrl: user.avatarUrl || null,
        companyName: user.companyName || null,
        companyWebsite: user.companyWebsite || null,
        industry: user.industry || null,
        companyStage: user.companyStage || 'BOOTSTRAPPED',
        tier: user.tier || 'PRO',
        role: user.role || 'USER',
        companyLogoUrl: (user as any).companyLogoUrl || (brandBrain as any)?.companyLogoUrl || null,
        logoPlacement: (user as any).logoPlacement || (brandBrain as any)?.logoPlacement || 'TOP_LEFT',
        targetCountry,
        festiveHolidays,
        telegramConnected: Boolean(user.telegramChatId),
        telegramPairCode: telegramPairCode || null,
        telegramBotUsername: botUsername,
        telegramDeepLink,
        linkedinConnected: Boolean(user.linkedinMemberId),
        linkedinMemberId: user.linkedinMemberId || null,
        linkedinTokenExpiry: user.linkedinTokenExpiry ? user.linkedinTokenExpiry.toISOString() : null,
        linkedinDaysRemaining,
        linkedinStatus,
        linkedinScopes: ['w_member_social', 'w_organization_social', 'openid', 'profile', 'email'],
        linkedinOrgId: (user as any).linkedinOrgId || (user.autopilotConfig as any)?.companyEngine?.orgId || (user.autopilotConfig as any)?.companyEngine?.organizationId || null,
        linkedinOrgName: (user as any).linkedinOrgName || (user.autopilotConfig as any)?.companyEngine?.organizationName || null,
        linkedinOrgVanity: (user as any).linkedinOrgVanity || null,
        linkedinOrgLogoUrl: (user as any).linkedinOrgLogoUrl || null,
        linkedinTargetMode: (user as any).linkedinTargetMode || ((user.autopilotConfig as any)?.operatingMode === 'DUAL_ENGINE' ? 'DUAL_ENGINE' : 'PERSONAL'),
        xConnected: Boolean(user.xConnected && user.xAccessToken),
        xUsername: user.xUsername || null,
        xMemberId: user.xMemberId || null,
        xTokenExpiry: user.xTokenExpiry ? user.xTokenExpiry.toISOString() : null,
        defaultPlatform: user.defaultPlatform || 'BOTH',
        autopilotConfig: (user as any).autopilotConfig || null,
      },
      brandBrain: brandBrain ? {
        headline: brandBrain.headline,
        targetAudience: brandBrain.targetAudience,
        corePillars: brandBrain.corePillars,
        toneKeywords: brandBrain.toneKeywords,
        contrarianBeliefs: brandBrain.contrarianBeliefs,
        websiteUrl: brandBrain.websiteUrl,
        blogUrl: brandBrain.blogUrl,
        productContext: brandBrain.productContext,
        writingDna: brandBrain.writingDna,
        goldenSamples: brandBrain.goldenSamples,
        companyLogoUrl: (brandBrain as any).companyLogoUrl,
        logoPlacement: (brandBrain as any).logoPlacement || 'TOP_LEFT',
        targetCountry,
        festiveHolidays,
      } : null,
      milestones: user.milestones || [],
      featureInputs: user.featureInputs || [],
    });

    // Renew persistent session cookies for 365 days on local device
    const cookieMaxAge = 365 * 24 * 60 * 60;
    response.cookies.set('voicespread_session_email', user.email, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    response.cookies.set('voicespread_session_user_id', user.id, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    response.cookies.set('vokvelo_session_email', user.email, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    response.cookies.set('vokvelo_session_user_id', user.id, {
      path: '/',
      maxAge: cookieMaxAge,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * PUT /api/profile
 * Updates the user's profile, BrandBrain, Logo, and Festive Calendar in the PostgreSQL database.
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    const cookieEmail = req.cookies.get('voicespread_session_email')?.value || req.cookies.get('vokvelo_session_email')?.value;

    let sessionUser = null;
    if (cookieUserId) {
      sessionUser = await prisma.user.findUnique({ where: { id: cookieUserId } });
    }
    if (!sessionUser && cookieEmail) {
      sessionUser = await prisma.user.findUnique({ where: { email: cookieEmail } });
    }
    if (!sessionUser && body.userId) {
      sessionUser = await prisma.user.findUnique({ where: { id: body.userId } });
    }

    if (!sessionUser || sessionUser.isDeleted) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'No active session found. Please sign in.' },
        { status: 401 }
      );
    }

    let targetUserId = sessionUser.id;
    if (body.userId && body.userId !== sessionUser.id) {
      if (sessionUser.role !== 'SUPER_ADMIN') {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Access denied: You cannot modify another user profile.' },
          { status: 403 }
        );
      }
      targetUserId = body.userId;
    }

    const {
      name,
      headline,
      targetAudience,
      corePillars,
      toneKeywords,
      contrarianBeliefs,
      websiteUrl,
      blogUrl,
      productContext,
      writingDna,
      goldenSamples,
      companyLogoUrl,
      logoPlacement = 'TOP_LEFT',
      targetCountry = 'GLOBAL',
      festiveHolidays,
      autopilotConfig,
      linkedinOrgId,
      linkedinOrgName,
      linkedinOrgVanity,
      linkedinOrgLogoUrl,
      linkedinTargetMode,
    } = body;

    // 1. Update User Record
    await prisma.user.update({
      where: { id: targetUserId },
      data: {
        ...(name ? { name } : {}),
        ...(websiteUrl ? { companyWebsite: websiteUrl } : {}),
        companyLogoUrl: companyLogoUrl || null,
        logoPlacement,
        targetCountry,
        festiveHolidays: festiveHolidays || undefined,
        ...(autopilotConfig !== undefined ? { autopilotConfig: autopilotConfig as any } : {}),
      } as any,
    });

    if (linkedinOrgId !== undefined || linkedinOrgName !== undefined || linkedinTargetMode !== undefined) {
      try {
        await prisma.$executeRawUnsafe(
          `UPDATE "User" SET "linkedinOrgId" = $1, "linkedinOrgName" = $2, "linkedinTargetMode" = $3 WHERE "id" = $4`,
          linkedinOrgId ? String(linkedinOrgId).trim() : null,
          linkedinOrgName ? String(linkedinOrgName).trim() : null,
          linkedinTargetMode || 'PERSONAL',
          targetUserId
        );
      } catch (rawErr) {
        // Safely ignored if database columns are missing
      }
    }

    // 2. Upsert BrandBrain Record
    const brandBrain = await prisma.brandBrain.upsert({
      where: { userId: targetUserId },
      update: {
        ...(headline ? { headline } : {}),
        ...(targetAudience ? { targetAudience } : {}),
        ...(Array.isArray(corePillars) ? { corePillars: corePillars.slice(0, 3) } : {}),
        ...(Array.isArray(toneKeywords) ? { toneKeywords } : {}),
        ...(Array.isArray(contrarianBeliefs) ? { contrarianBeliefs } : {}),
        ...(websiteUrl !== undefined ? { websiteUrl: websiteUrl || null } : {}),
        ...(blogUrl !== undefined ? { blogUrl: blogUrl || null } : {}),
        ...(productContext !== undefined ? { productContext: productContext || null } : {}),
        ...(writingDna !== undefined ? { writingDna: writingDna || null } : {}),
        ...(Array.isArray(goldenSamples) ? { goldenSamples } : {}),
        companyLogoUrl: companyLogoUrl || null,
        logoPlacement,
        targetCountry,
        festiveHolidays: festiveHolidays || undefined,
      } as any,
      create: {
        userId: targetUserId,
        headline: headline || 'Founder & CEO',
        targetAudience: targetAudience || 'B2B Tech Leaders',
        corePillars: Array.isArray(corePillars) ? corePillars.slice(0, 3) : ['Engineering', 'Growth', 'Product'],
        toneKeywords: Array.isArray(toneKeywords) ? toneKeywords : ['Direct', 'Pragmatic'],
        contrarianBeliefs: Array.isArray(contrarianBeliefs) ? contrarianBeliefs : ['Simplicity beats complexity.'],
        websiteUrl: websiteUrl || null,
        blogUrl: blogUrl || null,
        productContext: productContext || null,
        writingDna: writingDna || null,
        goldenSamples: Array.isArray(goldenSamples) ? goldenSamples : [],
        styleCorrections: [],
        companyLogoUrl: companyLogoUrl || null,
        logoPlacement,
        targetCountry,
        festiveHolidays: festiveHolidays || undefined,
      } as any,
    });

    // 3. Sync Festive Holidays into BrandMilestones
    if (Array.isArray(festiveHolidays)) {
      for (const h of festiveHolidays as FestiveHoliday[]) {
        if (h.name && h.date) {
          const parsedDate = new Date(h.date);
          if (!isNaN(parsedDate.getTime())) {
            const existing = await prisma.brandMilestone.findFirst({
              where: { userId: targetUserId, title: h.name, eventType: 'FESTIVE' },
            });
            if (existing) {
              await prisma.brandMilestone.update({
                where: { id: existing.id },
                data: {
                  date: parsedDate,
                  postPrompt: h.promptHint || null,
                  isActive: h.enabled ?? true,
                },
              });
            } else if (h.enabled) {
              await prisma.brandMilestone.create({
                data: {
                  userId: targetUserId,
                  title: h.name,
                  eventType: 'FESTIVE',
                  date: parsedDate,
                  postPrompt: h.promptHint || null,
                  description: `Cultural & Festive celebration for ${targetCountry}`,
                  isActive: true,
                },
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true, brandBrain });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  return PUT(req);
}

/**
 * DELETE /api/profile
 * Allows the founder to safely deactivate and mark their account for deletion (Soft Delete).
 * In accordance with enterprise safety standards:
 * - Does NOT drop database records or delete user data.
 * - Marks the user as isDeleted: true and timestamps deletedAt.
 * - Halts dual-engine autopilot and pauses all active posting queues immediately.
 * - Invalids active session cookies across all browser scopes.
 */
export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let targetUserId = url.searchParams.get('userId');

    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    if (!targetUserId && cookieUserId) {
      targetUserId = cookieUserId;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'No active session found.' }, { status: 401 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Soft Delete: Preserves all posts, BrandBrain, milestones, and media files intact in the database
    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        // Deactivate all autonomous autopilot engines immediately
        autopilotConfig: {
          ...(typeof existingUser.autopilotConfig === 'object' && existingUser.autopilotConfig !== null ? existingUser.autopilotConfig : {}),
          enabled: false,
          operatingMode: 'PAUSED',
        },
      },
    });

    const response = NextResponse.json({
      success: true,
      message: 'Account successfully deactivated and marked for deletion. Historical data preserved.',
      deletedAt: updatedUser.deletedAt,
    });

    // Invalidate and expire all session cookies immediately
    const expiredCookies = [
      'voicespread_session_user_id',
      'voicespread_session_email',
      'voicespread_session_token',
      'vokvelo_session_user_id',
      'vokvelo_session_email',
      'vokvelo_session_token',
      'x_oauth_state',
      'x_oauth_verifier',
      'x_oauth_user_id',
    ];

    for (const name of expiredCookies) {
      response.cookies.set(name, '', {
        path: '/',
        maxAge: 0,
        expires: new Date(0),
      });
      response.cookies.delete({
        name,
        path: '/',
      });
    }

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
