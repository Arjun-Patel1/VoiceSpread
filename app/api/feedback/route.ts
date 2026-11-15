import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';

// In-memory rate limiting to prevent spam
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10; // Max 10 submissions per minute
}

/**
 * POST /api/feedback
 * Captures user feedback, feature requests, bug reports, and ratings.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
    if (isRateLimited(ip)) {
      return NextResponse.json({ success: false, error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const body = await req.json();
    const {
      email,
      message,
      rating,
      category = 'GENERAL',
      sourceUrl = '/',
      userId,
      deviceInfo,
      website_trap,
    } = body;

    // 1. Anti-spam bot honeypot
    if (website_trap && String(website_trap).trim().length > 0) {
      return NextResponse.json({ success: true, id: 'bot_suppressed' });
    }

    // 2. Validate message
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: 'Please enter a message with at least 5 characters.' },
        { status: 400 }
      );
    }

    const cleanMessage = message.trim().slice(0, 3000);
    const cleanEmail = email && typeof email === 'string' && email.includes('@')
      ? email.trim().toLowerCase()
      : null;
    const cleanRating = rating && typeof rating === 'number' && rating >= 1 && rating <= 5
      ? Math.round(rating)
      : null;
    const cleanCategory = ['FEATURE_REQUEST', 'BUG', 'CONTENT_QUALITY', 'GENERAL'].includes(String(category).toUpperCase())
      ? String(category).toUpperCase()
      : 'GENERAL';

    const feedback = await prisma.userFeedback.create({
      data: {
        userId: userId || null,
        email: cleanEmail,
        category: cleanCategory,
        rating: cleanRating,
        message: cleanMessage,
        sourceUrl: sourceUrl || '/',
        deviceInfo: deviceInfo || null,
        status: 'NEW',
      },
    });

    return NextResponse.json({
      success: true,
      feedbackId: feedback.id,
      message: 'Thank you! Your feedback has been received directly by the founder.',
    });
  } catch (error: any) {
    console.error('[Feedback API POST Error]:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to submit feedback. Please try again.') },
      { status: 500 }
    );
  }
}

/**
 * GET /api/feedback
 * Fetch feedback list and analytics for Admin Dashboard
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { email: { contains: q, mode: 'insensitive' } },
        { message: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [allFeedbacks, feedbacks] = await Promise.all([
      prisma.userFeedback.findMany({
        select: { id: true, rating: true, status: true, category: true },
      }),
      prisma.userFeedback.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
          user: {
            select: { id: true, name: true, email: true, companyName: true, tier: true },
          },
        },
      }),
    ]);

    const ratedFeedbacks = allFeedbacks.filter(f => f.rating !== null);
    const avgRating = ratedFeedbacks.length > 0
      ? Number((ratedFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / ratedFeedbacks.length).toFixed(1))
      : 5.0;

    const summary = {
      total: allFeedbacks.length,
      newCount: allFeedbacks.filter(f => f.status === 'NEW').length,
      reviewedCount: allFeedbacks.filter(f => f.status === 'REVIEWED').length,
      resolvedCount: allFeedbacks.filter(f => f.status === 'RESOLVED').length,
      avgRating,
      byCategory: {
        featureRequests: allFeedbacks.filter(f => f.category === 'FEATURE_REQUEST').length,
        bugs: allFeedbacks.filter(f => f.category === 'BUG').length,
        quality: allFeedbacks.filter(f => f.category === 'CONTENT_QUALITY').length,
        general: allFeedbacks.filter(f => f.category === 'GENERAL').length,
      },
    };

    return NextResponse.json({
      success: true,
      summary,
      feedbacks: feedbacks.map(f => ({
        id: f.id,
        userId: f.userId,
        email: f.email || f.user?.email || null,
        name: f.user?.name || null,
        category: f.category,
        rating: f.rating,
        message: f.message,
        sourceUrl: f.sourceUrl,
        status: f.status,
        adminNotes: f.adminNotes,
        createdAt: f.createdAt,
      })),
    });
  } catch (error: any) {
    console.error('[Feedback API GET Error]:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to fetch feedback') },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/feedback
 * Admin action to toggle status (NEW -> REVIEWED -> RESOLVED) and add notes
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { feedbackId, status, adminNotes } = body;

    if (!feedbackId) {
      return NextResponse.json({ success: false, error: 'feedbackId is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    const updated = await prisma.userFeedback.update({
      where: { id: feedbackId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      feedback: updated,
      message: 'Feedback updated successfully.',
    });
  } catch (error: any) {
    console.error('[Feedback API PATCH Error]:', error);
    return NextResponse.json(
      { success: false, error: sanitizeDbError(error, 'Failed to update feedback') },
      { status: 500 }
    );
  }
}
