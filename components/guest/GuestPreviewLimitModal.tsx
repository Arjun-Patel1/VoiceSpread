'use client';

import React from 'react';
import Link from 'next/link';

interface GuestPreviewLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPreBook?: () => void;
}

export function GuestPreviewLimitModal({
  isOpen,
  onClose,
  onOpenPreBook,
}: GuestPreviewLimitModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp relative overflow-hidden">
        {/* Glow ambient background element */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center text-xl font-black shadow-xs">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Free Preview Limit Reached</h3>
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  2/2 Used
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Guest visitors get 2 free AI content audits</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Value Proposition */}
        <div className="space-y-3">
          <p className="text-xs text-slate-600 leading-relaxed">
            You&apos;ve experienced VoiceSpread&apos;s AI audit and vector carousel engine. To generate unlimited founder posts, activate autopilot scheduling, and pair your personal profiles, start your 14-day free VIP trial.
          </p>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
              Unlocked on Free 14-Day Trial:
            </div>
            <ul className="space-y-1.5 text-slate-600 text-xs">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Unlimited voice note intake &amp; 1080×1350 vector PDF carousels</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Mode 1 Human-in-the-Loop review queue &amp; safety gate</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Omnichannel LinkedIn + 𝕏 (Twitter) direct 1-tap publishing</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-1">
          {onOpenPreBook ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPreBook();
              }}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm text-center shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>🚀 Start 14-Day Free Trial (No Card Needed)</span>
              <span>→</span>
            </button>
          ) : (
            <Link
              href="/signup"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm text-center shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
            >
              <span>🚀 Start 14-Day Free Trial (No Card Needed)</span>
              <span>→</span>
            </Link>
          )}

          <Link
            href="/login"
            className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs text-center transition block"
          >
            Already have an account? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
