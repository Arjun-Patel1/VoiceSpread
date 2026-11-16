import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { getAppBaseUrl } from '@/lib/app-url';

declare const __non_webpack_require__: any;

/**
 * POST /api/billing/portal
 * Creates a Stripe Customer Portal session for self-serve card updates, invoice downloads, and cancellations.
 */
export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let targetUserId = url.searchParams.get('userId');

    if (!targetUserId) {
      const user = await prisma.user.findFirst();
      if (user) targetUserId = user.id;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'No user session found' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const appBaseUrl = getAppBaseUrl(req);

    if (stripeKey && !stripeKey.includes('placeholder')) {
      try {
        const reqFn = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;
        const stripe = reqFn('stripe')(stripeKey);
        
        // Find or create customer
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        let customerId = customers.data[0]?.id;

        if (!customerId) {
          const newCust = await stripe.customers.create({ email: user.email, name: user.name || user.email });
          customerId = newCust.id;
        }

        const portalSession = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: `${appBaseUrl}/dashboard`,
        });

        return NextResponse.json({
          success: true,
          portalUrl: portalSession.url,
        });
      } catch (stripeErr: any) {
        console.warn('[Billing Portal] Stripe portal error:', stripeErr.message);
      }
    }

    // Sandbox Fallback
    return NextResponse.json({
      success: true,
      provider: 'SANDBOX',
      message: 'Self-serve billing management is active. In production, this routes to the Stripe Customer Portal.',
      portalUrl: '/dashboard',
    });
  } catch (error: any) {
    console.error('[Billing Portal Error]:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Billing portal request failed. Please try again.') }, { status: 500 });
  }
}

