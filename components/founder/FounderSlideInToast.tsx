'use client';

import React, { useState, useEffect } from 'react';

interface FounderSlideInToastProps {
  isModalOpen?: boolean;
}

export function FounderSlideInToast({ isModalOpen = false }: FounderSlideInToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if user previously dismissed toast in this session
    if (typeof window !== 'undefined') {
      const dismissed = sessionStorage.getItem('voicespread_founder_toast_dismissed');
      if (dismissed === 'true') {
        setIsDismissed(true);
        return;
      }
    }

    // 1. Time-based trigger (20 seconds)
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 20000);

    // 2. Scroll-based trigger (scroll past 35% of page)
    function handleScroll() {
      if (window.scrollY > 1200) {
        setIsVisible(true);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  function handleDismiss() {
    setIsVisible(false);
    setIsDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('voicespread_founder_toast_dismissed', 'true');
    }
  }

  // Never render if dismissed, or suppressed because a modal is open
  if (isDismissed || !isVisible || isModalOpen) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-5 z-40 max-w-[calc(100vw-1.5rem)] sm:max-w-sm w-auto sm:w-full bg-white/95 backdrop-blur-md rounded-2xl border border-blue-200/80 shadow-2xl p-4 sm:p-4.5 animate-slideUp transition-all duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            AP
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-900">Arjun Patel</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                Founder
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Direct Founder Access</div>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-700 w-6 h-6 rounded-full flex items-center justify-center text-xs transition cursor-pointer"
          aria-label="Dismiss toast"
        >
          ✕
        </button>
      </div>

      <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
        Looking to build a more personalised distribution engine for your company across platforms? Let’s talk directly.
      </p>

      <div className="mt-3.5 flex items-center gap-2">
        <a
          href="https://calendly.com/arjunpatel89806/30min"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold text-center transition shadow-xs flex items-center justify-center gap-1"
        >
          <span>📅 Book Call</span>
          <span>→</span>
        </a>

        <a
          href="mailto:arjunpatel89806@gmail.com?subject=VoiceSpread%20Founder%20Inquiry"
          className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition text-center"
        >
          Email Founder
        </a>
      </div>
    </div>
  );
}
