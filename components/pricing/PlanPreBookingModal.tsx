'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getClientSession } from '@/lib/client-session';
import { getOrCreateSessionId, getOrCreateVisitorId, trackCtaClick } from '@/lib/telemetry';

export type PricingTier = 'starter' | 'pro' | 'scale';

interface PlanPreBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: PricingTier;
  billingInterval: 'monthly' | 'annual';
  price: number;
  initialLeadId?: string | null;
}

const TIER_META: Record<PricingTier, {
  name: string;
  subtitle: string;
  monthlyPrice: number;
  annualPrice: number;
  annualSavingsUsd: number;
  badge: string;
  highlight: string;
}> = {
  starter: {
    name: 'Starter',
    subtitle: 'Solo Technical Founders & Builders',
    monthlyPrice: 29,
    annualPrice: 24,
    annualSavingsUsd: 60,
    badge: 'Solo Founder Allocation',
    highlight: '12 Voice Takes / mo + Anti-Slop Critic Gate',
  },
  pro: {
    name: 'Founder Pro',
    subtitle: 'Scaling Founders & Active Executives',
    monthlyPrice: 99,
    annualPrice: 79,
    annualSavingsUsd: 240,
    badge: 'Most Popular Founder Tier',
    highlight: 'Unlimited Spoken Takes + 40 Vector Themes + Zero-Input Mode 2',
  },
  scale: {
    name: 'Scale & Executive',
    subtitle: 'Multi-Founder Teams & Portfolio Programs',
    monthlyPrice: 179,
    annualPrice: 143,
    annualSavingsUsd: 432,
    badge: 'Executive Allocation',
    highlight: 'Up to 5 Founder Profiles + Team BrandBrain + White-Glove Setup',
  },
};

export function PlanPreBookingModal({
  isOpen,
  onClose,
  tier: initialTier,
  billingInterval,
  price: initialPrice,
  initialLeadId,
}: PlanPreBookingModalProps) {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState<PricingTier>(initialTier || 'pro');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPrebookedSuccess, setIsPrebookedSuccess] = useState(false);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(initialLeadId || null);

  const emailInputRef = useRef<HTMLInputElement>(null);

  // Sync selected tier when prop changes
  useEffect(() => {
    if (initialTier) {
      setSelectedTier(initialTier);
    }
  }, [initialTier]);

  const meta = TIER_META[selectedTier] || TIER_META.pro;
  const currentPrice = billingInterval === 'annual' ? meta.annualPrice : meta.monthlyPrice;

  // Hydrate logged-in session and focus input
  useEffect(() => {
    if (isOpen) {
      const session = getClientSession();
      if (session?.email) {
        setEmail(session.email);
      }
      setIsPrebookedSuccess(false);
      setErrorMessage(null);

      // Auto focus email input
      setTimeout(() => {
        emailInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialLeadId) {
      setActiveLeadId(initialLeadId);
    }
  }, [initialLeadId]);

  // Handle ESC key to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function validateEmail(val: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val.trim());
  }

  async function submitLead(targetStatus: 'TRIAL_STARTED' | 'PREBOOKED'): Promise<{ ok: boolean; returnedLeadId?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !validateEmail(cleanEmail)) {
      setErrorMessage('Please enter a valid work email address (e.g. founder@company.com).');
      emailInputRef.current?.focus();
      return { ok: false };
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const sessionId = getOrCreateSessionId();
    const visitorId = getOrCreateVisitorId();

    try {
      const res = await fetch('/api/leads/prebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: activeLeadId || undefined,
          name: name.trim() || undefined,
          email: cleanEmail,
          planTier: selectedTier.toUpperCase(),
          billingInterval: billingInterval.toUpperCase(),
          priceUsd: currentPrice,
          status: targetStatus,
          sessionId,
          visitorId,
          sourceUrl: window.location.pathname,
          honeypot,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const leadIdToUse = data.leadId || activeLeadId;
        if (leadIdToUse) setActiveLeadId(leadIdToUse);

        trackCtaClick(
          targetStatus === 'TRIAL_STARTED' ? 'cta_prebook_start_trial' : 'cta_prebook_notify_me',
          targetStatus === 'TRIAL_STARTED' ? 'Start 14-Day Free Trial' : 'Notify Me On Launch',
          { tier: selectedTier, billingInterval, price: currentPrice, email: cleanEmail },
          '/'
        );
        return { ok: true, returnedLeadId: leadIdToUse };
      } else {
        setErrorMessage(data.error || 'Failed to reserve pre-booking. Please try again.');
        return { ok: false };
      }
    } catch {
      setErrorMessage('Network connection error. Please try again.');
      return { ok: false };
    } finally {
      setIsSubmitting(false);
    }
  }

  // Action 1: Start 14-Day Free Trial immediately
  async function handleStartTrial() {
    const result = await submitLead('TRIAL_STARTED');
    if (result.ok) {
      onClose();
      const params = new URLSearchParams({
        email: email.trim().toLowerCase(),
        name: name.trim(),
        tier: selectedTier,
        interval: billingInterval,
      });
      if (result.returnedLeadId) {
        params.set('leadId', result.returnedLeadId);
      }
      window.location.href = `/signup?${params.toString()}`;
    }
  }

  // Action 2: Passive notification reservation
  async function handleNotifyMe() {
    const result = await submitLead('PREBOOKED');
    if (result.ok) {
      setIsPrebookedSuccess(true);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Blurred Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-200"
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 z-10 overflow-hidden transform transition-all duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center text-sm font-bold transition cursor-pointer"
          aria-label="Close pre-booking modal"
        >
          ✕
        </button>

        {!isPrebookedSuccess ? (
          <div className="space-y-5">
            {/* Header Badge */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                <span>Early Founder Pre-Booking • Official Billing Launching Soon</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Lock In 20% Lifetime Founder Pricing
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We are calibrating dedicated GPU inference clusters before turning on automated credit card billing. Pre-book your allocation today with zero charge, and test the full platform right now.
              </p>
            </div>

            {/* Interactive Tier Switcher Tab */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Choose Plan Allocation:
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(['starter', 'pro', 'scale'] as PricingTier[]).map((t) => {
                  const isSelected = selectedTier === t;
                  const item = TIER_META[t];
                  const itemPrice = billingInterval === 'annual' ? item.annualPrice : item.monthlyPrice;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTier(t)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="text-[10px] font-normal text-slate-500">${itemPrice}/mo</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Plan Snapshot Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                    {meta.badge}
                  </span>
                  <h4 className="text-base font-bold text-slate-900">{meta.name}</h4>
                  <div className="text-xs text-slate-500">{meta.subtitle}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold text-slate-900">
                    ${currentPrice}
                    <span className="text-xs font-normal text-slate-500">/mo</span>
                  </div>
                  {billingInterval === 'annual' ? (
                    <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Save ${meta.annualSavingsUsd}/year (Annual)
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-500">
                      Billed monthly
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-600 pt-2 border-t border-slate-200/60 flex items-center gap-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>{meta.highlight}</span>
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                {errorMessage}
              </div>
            )}

            {/* Honeypot hidden input */}
            <input
              type="text"
              name="company_fax_trap"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {/* Form Fields */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Founder Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Marc Andreessen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email <span className="text-blue-600">*</span>
                </label>
                <input
                  ref={emailInputRef}
                  type="email"
                  required
                  placeholder="founder@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Dual CTA Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleStartTrial}
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Reserving...' : `Start 14-Day Free Trial (${meta.name}) →`}</span>
              </button>

              <button
                type="button"
                onClick={handleNotifyMe}
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <span>Notify Me When Official Billing Launches</span>
              </button>
            </div>

            {/* Existing User Login Prompt */}
            <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
              Already have an account?{' '}
              <Link
                href="/login"
                onClick={() => onClose()}
                className="font-bold text-blue-600 hover:underline"
              >
                Sign in here →
              </Link>
            </div>
          </div>
        ) : (
          /* Confirmation State for Notify Me Option */
          <div className="text-center py-6 space-y-5">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-bold">
              ✓
            </div>
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                Founder Allocation Reserved
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">
                You’re on the VIP Founder List!
              </h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                We’ve recorded your interest in the <strong className="text-slate-900">{meta.name} (${currentPrice}/mo)</strong> tier. You will receive an exclusive invite with your <strong className="text-slate-900">20% lifetime discount code</strong> the moment official payments launch.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-600 space-y-1">
              <div>Confirmation sent to: <span className="font-bold text-slate-900">{email}</span></div>
              <div className="text-[11px] text-slate-500">Zero card charged • No commitment required</div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  const params = new URLSearchParams({
                    email: email.trim().toLowerCase(),
                    name: name.trim(),
                    tier: selectedTier,
                    interval: billingInterval,
                  });
                  if (activeLeadId) {
                    params.set('leadId', activeLeadId);
                  }
                  window.location.href = `/signup?${params.toString()}`;
                }}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 transition cursor-pointer"
              >
                Start 14-Day Free Trial in the Meantime →
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
