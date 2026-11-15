'use client';

import React, { useState, useEffect } from 'react';
import { getClientSession } from '@/lib/client-session';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: 'FEATURE_REQUEST', label: 'Feature Request', icon: '✨' },
  { id: 'BUG', label: 'Bug Report', icon: '🐛' },
  { id: 'CONTENT_QUALITY', label: 'Content & Tone Quality', icon: '🎯' },
  { id: 'GENERAL', label: 'General Thought', icon: '💬' },
];

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState('GENERAL');
  const [rating, setRating] = useState<number | null>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const session = getClientSession();
      if (session?.email) {
        setEmail(session.email);
      }
      setIsSuccess(false);
      setErrorMessage(null);
    }
  }, [isOpen]);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message || message.trim().length < 5) {
      setErrorMessage('Please share at least a few words (minimum 5 characters).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const session = getClientSession();
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          rating,
          message: message.trim(),
          email: email.trim() || undefined,
          userId: session?.userId || undefined,
          sourceUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
          deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
          website_trap: honeypot,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsSuccess(true);
      } else {
        setErrorMessage(data.error || 'Failed to send feedback. Please try again.');
      }
    } catch {
      setErrorMessage('Network connection error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 z-10 overflow-hidden transform transition-all animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center text-sm font-bold transition cursor-pointer"
          aria-label="Close modal"
        >
          ✕
        </button>

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80">
                <span>Direct Founder Line</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Share Your Feedback
              </h3>
              <p className="text-xs text-slate-500">
                Your thoughts go directly to Arjun (Founder) to guide the next release.
              </p>
            </div>

            {/* Category Pills */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Category
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition text-left cursor-pointer ${
                      category === c.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80'
                    }`}
                  >
                    <span>{c.icon}</span>
                    <span className="truncate text-[11px]">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Star Rating */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                How is your VoiceSpread experience so far?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverRating !== null ? hoverRating : (rating || 0)) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRating(star)}
                      className="text-2xl transition transform hover:scale-115 focus:outline-none cursor-pointer"
                    >
                      {active ? '★' : '☆'}
                    </button>
                  );
                })}
                <span className="text-xs text-slate-400 font-semibold ml-2">
                  {rating === 5 ? 'Elite 🚀' : rating === 4 ? 'Great 👍' : rating === 3 ? 'Okay 😐' : rating ? 'Needs Work 🛠️' : 'Rate'}
                </span>
              </div>
            </div>

            {/* Message Area */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Your Note <span className="text-blue-600">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="What did you like, what was clunky, or what feature would make this indispensable for your brand?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition resize-none"
              />
            </div>

            {/* Optional Email */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Your Email <span className="text-slate-400 font-normal">(Optional, if you’d like a reply)</span>
              </label>
              <input
                type="email"
                placeholder="founder@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition"
              />
            </div>

            {/* Bot Honeypot */}
            <input
              type="text"
              name="website_trap"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {errorMessage && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Sending...' : 'Send Direct to Founder →'}</span>
            </button>
          </form>
        ) : (
          /* Confirmation Screen */
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">
              ✓
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-extrabold text-slate-900">
                Feedback Received!
              </h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Thank you for helping shape VoiceSpread. Arjun reads every single submission personally.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
