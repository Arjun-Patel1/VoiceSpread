import { NextRequest, NextResponse } from 'next/server';
import { prisma, sanitizeDbError } from '@/lib/prisma';
import { TIER_LIMITS, SubscriptionTier } from '@/lib/quota';
import { getAppBaseUrl } from '@/lib/app-url';

declare const __non_webpack_require__: any;

/**
 * POST /api/billing/checkout
 * Initiates a Stripe Checkout session or sandbox billing upgrade for the selected subscription tier.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tier = 'PRO', interval = 'monthly', userId: requestedUserId } = body;

    let targetUserId = requestedUserId;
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

    const normalizedTier = (tier.toUpperCase() || 'PRO') as SubscriptionTier;
    const tierConfig = TIER_LIMITS[normalizedTier] || TIER_LIMITS.PRO;
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const appBaseUrl = getAppBaseUrl(req);

    // 1. If real Stripe API key is provided, execute Stripe Checkout Session
    if (stripeKey && !stripeKey.includes('placeholder')) {
      try {
        const reqFn = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;
        const stripe = reqFn('stripe')(stripeKey);
        const unitAmount = interval === 'annual'
          ? tierConfig.annualPriceMonthlyUsd * 12 * 100
          : tierConfig.monthlyPriceUsd * 100;

        const session = await stripe.checkout.sessions.create({
          customer_email: user.email,
          client_reference_id: user.id,
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'usd',
                product_data: {
                  name: `Vokvelo ${tierConfig.name} (${interval === 'annual' ? 'Annual' : 'Monthly'})`,
                  description: `${tierConfig.monthlyLimit === 999999 ? 'Unlimited' : tierConfig.monthlyLimit} posts/mo • ${tierConfig.pdfCarouselsAllowed ? '5-Slide Satori PDF Carousels' : 'Standard Visuals'} • Mode 2 Autopilot`,
                },
                unit_amount: unitAmount,
                recurring: {
                  interval: interval === 'annual' ? 'year' : 'month',
                },
              },
              quantity: 1,
            },
          ],
          mode: 'subscription',
          success_url: `${appBaseUrl}/dashboard?payment=success&tier=${normalizedTier}`,
          cancel_url: `${appBaseUrl}/dashboard?payment=cancelled`,
          metadata: {
            userId: user.id,
            targetTier: normalizedTier,
            billingInterval: interval,
          },
        });

        return NextResponse.json({
          success: true,
          provider: 'STRIPE',
          checkoutUrl: session.url,
          sessionId: session.id,
        });
      } catch (stripeErr: any) {
        console.warn('[Billing] Stripe checkout creation warning, falling back to instant sandbox upgrade:', stripeErr.message);
      }
    }

    // 2. Sandbox / Instant Testing Mode (Instant Tier Upgrade for Local/Staging Testing)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        tier: normalizedTier,
      },
    });

    return NextResponse.json({
      success: true,
      provider: 'SANDBOX',
      message: `Tier successfully updated to ${tierConfig.name}! You now have ${tierConfig.monthlyLimit === 999999 ? 'unlimited' : tierConfig.monthlyLimit} posts per month.`,
      tier: normalizedTier,
      redirectUrl: `/dashboard?payment=success&tier=${normalizedTier}`,
    });
  } catch (error: any) {
    console.error('[Billing Checkout Error]:', error);
    return NextResponse.json({ error: sanitizeDbError(error, 'Checkout session failed. Please try again.') }, { status: 500 });
  }
}

