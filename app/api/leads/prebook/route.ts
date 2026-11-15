import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';

// Simple in-memory rate-limiter to prevent flood attacks
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 60; // Max 60 requests per minute
}

/**
 * POST /api/leads/prebook
 * Handles:
 * 1. Initial pricing card button tap (CLICKED_ONLY) with 15-min session deduplication.
 * 2. Pre-booking form submission (PREBOOKED or TRIAL_STARTED).
 * 3. Conversion link when account registration finishes (CONVERTED).
 */
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
    if (isRateLimited(ip)) {
      return NextResponse.json({ success: false, error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const body = await req.json();
    const {
      leadId,
      name,
      email,
      planTier = 'PRO',
      billingInterval = 'MONTHLY',
      priceUsd = 99,
      status = 'CLICKED_ONLY',
      userId,
      notes,
      sessionId,
      visitorId,
      sourceUrl = '/',
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType = 'DESKTOP',
      browser,
      os,
      honeypot,
    } = body;

    // 1. Bot Honeypot Defense: if filled, exit cleanly without database pollution
    if (honeypot && String(honeypot).trim().length > 0) {
      return NextResponse.json({ success: true, leadId: 'bot_suppressed' });
    }

    const normalizedTier = String(planTier).toUpperCase();
    const normalizedInterval = String(billingInterval).toUpperCase();
    const userAgent = req.headers.get('user-agent') || undefined;
    const cleanEmail = email && typeof email === 'string' && email.includes('@')
      ? email.trim().toLowerCase()
      : undefined;
    const cleanName = name && typeof name === 'string' && name.trim().length > 0
      ? name.trim()
      : undefined;

    // 2. Lead Update Flow (by leadId)
    if (leadId) {
      const existing = await prisma.planPreBookingLead.findUnique({
        where: { id: leadId },
      });

      if (existing) {
        const updated = await prisma.planPreBookingLead.update({
          where: { id: leadId },
          data: {
            name: cleanName || existing.name,
            email: cleanEmail || existing.email,
            status: status || existing.status,
            planTier: normalizedTier,
            billingInterval: normalizedInterval,
            priceUsd: Number(priceUsd) || existing.priceUsd,
            userId: userId || existing.userId,
            notes: notes !== undefined ? notes : existing.notes,
            ipAddress: ip,
            userAgent: userAgent || existing.userAgent,
          },
        });

        // If user submitted an email, started trial, or converted, mark web session as converted
        if (sessionId && (status === 'PREBOOKED' || status === 'TRIAL_STARTED' || status === 'CONVERTED')) {
          try {
            await prisma.webSession.updateMany({
              where: { sessionId },
              data: { converted: true },
            });
          } catch {
            // Non-blocking
          }
        }

        return NextResponse.json({
          success: true,
          leadId: updated.id,
          lead: updated,
          message: 'Pre-booking lead updated successfully.',
        });
      }
    }

    // 3. Email Submission without previous leadId (direct modal submit or email match)
    if (cleanEmail) {
      // Check if this email or session already has a lead
      const existingLead = await prisma.planPreBookingLead.findFirst({
        where: {
          OR: [
            { email: cleanEmail },
            ...(sessionId ? [{ sessionId }] : []),
          ],
        },
        orderBy: { createdAt: 'desc' },
      });

      if (existingLead) {
        const updated = await prisma.planPreBookingLead.update({
          where: { id: existingLead.id },
          data: {
            name: cleanName || existingLead.name,
            email: cleanEmail,
            planTier: normalizedTier,
            billingInterval: normalizedInterval,
            priceUsd: Number(priceUsd) || existingLead.priceUsd,
            status: status || existingLead.status,
            userId: userId || existingLead.userId,
            notes: notes !== undefined ? notes : existingLead.notes,
            ipAddress: ip,
            userAgent: userAgent || existingLead.userAgent,
          },
        });

        return NextResponse.json({
          success: true,
          leadId: updated.id,
          lead: updated,
          message: 'Pre-booking lead refreshed.',
        });
      }

      const newLead = await prisma.planPreBookingLead.create({
        data: {
          name: cleanName || null,
          email: cleanEmail,
          planTier: normalizedTier,
          billingInterval: normalizedInterval,
          priceUsd: Number(priceUsd) || 99,
          status: status || 'PREBOOKED',
          userId: userId || null,
          notes: notes || null,
          sessionId: sessionId || null,
          visitorId: visitorId || null,
          sourceUrl: sourceUrl || '/',
          referrer: referrer || null,
          utmSource: utmSource || null,
          utmMedium: utmMedium || null,
          utmCampaign: utmCampaign || null,
          deviceType: deviceType || 'DESKTOP',
          browser: browser || null,
          os: os || null,
          ipAddress: ip,
          userAgent: userAgent || null,
        },
      });

      if (sessionId) {
        try {
          await prisma.webSession.updateMany({
            where: { sessionId },
            data: { converted: true },
          });
        } catch {
          // Non-blocking
        }
      }

      return NextResponse.json({
        success: true,
        leadId: newLead.id,
        lead: newLead,
        message: 'Pre-booking reservation confirmed.',
      });
    }

    // 4. Initial Button Click Telemetry (Lead Created with status CLICKED_ONLY)
    // Avoid spamming rows if user taps the same button repeatedly in the same session
    if (sessionId) {
      const recentClick = await prisma.planPreBookingLead.findFirst({
        where: {
          sessionId,
          planTier: normalizedTier,
          status: 'CLICKED_ONLY',
          createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) }, // within last 15 min
        },
      });

      if (recentClick) {
        return NextResponse.json({
          success: true,
          leadId: recentClick.id,
          message: 'Existing click session reused.',
        });
      }
    }

    const clickLead = await prisma.planPreBookingLead.create({
      data: {
        planTier: normalizedTier,
        billingInterval: normalizedInterval,
        priceUsd: Number(priceUsd) || 99,
        status: 'CLICKED_ONLY',
        sessionId: sessionId || null,
        visitorId: visitorId || null,
        sourceUrl: sourceUrl || '/',
        referrer: referrer || null,
        utmSource: utmSource || null,
        utmMedium: utmMedium || null,
        utmCampaign: utmCampaign || null,
        deviceType: deviceType || 'DESKTOP',
        browser: browser || null,
        os: os || null,
        ipAddress: ip,
        userAgent: userAgent || null,
      },
    });

    return NextResponse.json({
      success: true,
      leadId: clickLead.id,
      message: 'Plan click recorded.',
    });
  } catch (error: any) {
    console.error('[PreBook API] Error recording lead demand:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to record plan reservation') },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/leads/prebook
 * Admin actions:
 * - Mark as notified / toggle notification status (sets isNotified and notifiedAt)
 * - Update status (e.g. CONVERTED, PREBOOKED)
 * - Add or update admin notes
 * - Supports single leadId or leadIds: string[] for bulk updates
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { leadId, leadIds, isNotified, status, notes } = body;

    const targetIds: string[] = leadIds && Array.isArray(leadIds)
      ? leadIds
      : leadId ? [leadId] : [];

    if (targetIds.length === 0) {
      return NextResponse.json({ success: false, error: 'Target leadId or leadIds required' }, { status: 400 });
    }

    const updateData: any = {};
    if (typeof isNotified === 'boolean') {
      updateData.isNotified = isNotified;
      updateData.notifiedAt = isNotified ? new Date() : null;
    }
    if (status && typeof status === 'string') {
      updateData.status = status;
    }
    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const result = await prisma.planPreBookingLead.updateMany({
      where: { id: { in: targetIds } },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      count: result.count,
      message: `Updated ${result.count} lead(s) successfully.`,
    });
  } catch (error: any) {
    console.error('[PreBook API PATCH] Error updating lead:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to update lead') },
      { status: 500 }
    );
  }
}

/**
 * GET /api/leads/prebook
 * Demand Analytics & CRM for Founder / Admin
 * Supports:
 * - format=csv (Downloads RFC-4180 CSV export)
 * - status=PREBOOKED | TRIAL_STARTED | CONVERTED | CLICKED_ONLY
 * - tier=STARTER | PRO | SCALE
 * - search=query
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get('format');
    const filterStatus = searchParams.get('status');
    const filterTier = searchParams.get('tier');
    const search = searchParams.get('search');

    const where: any = {};
    if (filterStatus && filterStatus !== 'ALL') {
      where.status = filterStatus;
    }
    if (filterTier && filterTier !== 'ALL') {
      where.planTier = filterTier.toUpperCase();
    }
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { email: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
      ];
    }

    // Fetch leads with optional user relation
    const leads = await prisma.planPreBookingLead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: format === 'csv' ? 1000 : 200,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            companyName: true,
            tier: true,
            trialEndsAt: true,
            createdAt: true,
          },
        },
      },
    });

    // 1. CSV Export Handler
    if (format === 'csv') {
      const headers = [
        'ID',
        'Full Name',
        'Email',
        'Plan Tier',
        'Billing Interval',
        'Price (USD/mo)',
        'Status',
        'Notified',
        'Notified At',
        'User ID',
        'Device Type',
        'Created At',
      ];

      const csvRows = [headers.join(',')];
      for (const lead of leads) {
        const escape = (val: any) => {
          if (val === null || val === undefined) return '""';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        };

        csvRows.push([
          escape(lead.id),
          escape(lead.name || 'Anonymous'),
          escape(lead.email || 'No email submitted'),
          escape(lead.planTier),
          escape(lead.billingInterval),
          escape(lead.priceUsd),
          escape(lead.status),
          escape(lead.isNotified ? 'YES' : 'NO'),
          escape(lead.notifiedAt ? lead.notifiedAt.toISOString() : ''),
          escape(lead.userId || ''),
          escape(lead.deviceType || 'DESKTOP'),
          escape(lead.createdAt.toISOString()),
        ].join(','));
      }

      const csvContent = csvRows.join('\r\n');
      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="voicespread_founder_prebooking_leads_${new Date().toISOString().slice(0, 10)}.csv"`,
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    // 2. Aggregated Summary Metrics (across all leads)
    const allLeads = await prisma.planPreBookingLead.findMany({
      select: { planTier: true, status: true, isNotified: true },
    });

    const totalClicks = allLeads.filter(l => l.status === 'CLICKED_ONLY').length;
    const totalPrebooked = allLeads.filter(l => l.status === 'PREBOOKED').length;
    const totalTrialStarted = allLeads.filter(l => l.status === 'TRIAL_STARTED').length;
    const totalConverted = allLeads.filter(l => l.status === 'CONVERTED').length;
    const totalNotified = allLeads.filter(l => l.isNotified).length;
    const totalHighIntent = totalPrebooked + totalTrialStarted + totalConverted;
    const conversionRate = totalClicks > 0
      ? Math.round((totalHighIntent / (totalClicks + totalHighIntent)) * 100)
      : 0;

    const breakdown = {
      STARTER: {
        total: allLeads.filter(l => l.planTier === 'STARTER').length,
        clicks: allLeads.filter(l => l.planTier === 'STARTER' && l.status === 'CLICKED_ONLY').length,
        prebooked: allLeads.filter(l => l.planTier === 'STARTER' && l.status === 'PREBOOKED').length,
        trialStarted: allLeads.filter(l => l.planTier === 'STARTER' && l.status === 'TRIAL_STARTED').length,
        converted: allLeads.filter(l => l.planTier === 'STARTER' && l.status === 'CONVERTED').length,
      },
      PRO: {
        total: allLeads.filter(l => l.planTier === 'PRO').length,
        clicks: allLeads.filter(l => l.planTier === 'PRO' && l.status === 'CLICKED_ONLY').length,
        prebooked: allLeads.filter(l => l.planTier === 'PRO' && l.status === 'PREBOOKED').length,
        trialStarted: allLeads.filter(l => l.planTier === 'PRO' && l.status === 'TRIAL_STARTED').length,
        converted: allLeads.filter(l => l.planTier === 'PRO' && l.status === 'CONVERTED').length,
      },
      SCALE: {
        total: allLeads.filter(l => l.planTier === 'SCALE').length,
        clicks: allLeads.filter(l => l.planTier === 'SCALE' && l.status === 'CLICKED_ONLY').length,
        prebooked: allLeads.filter(l => l.planTier === 'SCALE' && l.status === 'PREBOOKED').length,
        trialStarted: allLeads.filter(l => l.planTier === 'SCALE' && l.status === 'TRIAL_STARTED').length,
        converted: allLeads.filter(l => l.planTier === 'SCALE' && l.status === 'CONVERTED').length,
      },
    };

    return NextResponse.json({
      success: true,
      summary: {
        totalTotal: allLeads.length,
        totalClicks,
        totalPrebooked,
        totalTrialStarted,
        totalConverted,
        totalHighIntent,
        totalNotified,
        conversionRate,
      },
      breakdown,
      leads: leads.map(l => ({
        id: l.id,
        name: l.name,
        email: l.email,
        planTier: l.planTier,
        billingInterval: l.billingInterval,
        priceUsd: l.priceUsd,
        status: l.status,
        isNotified: l.isNotified,
        notifiedAt: l.notifiedAt,
        notes: l.notes,
        userId: l.userId,
        registeredUser: l.user ? {
          id: l.user.id,
          name: l.user.name,
          email: l.user.email,
          tier: l.user.tier,
          trialEndsAt: l.user.trialEndsAt,
        } : null,
        createdAt: l.createdAt,
      })),
    });
  } catch (error: any) {
    console.error('[PreBook API] Error fetching demand stats:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to fetch demand statistics') },
      { status: 500 }
    );
  }
}
