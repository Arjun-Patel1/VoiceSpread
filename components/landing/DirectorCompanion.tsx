'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export function DirectorCompanion() {
  // Eye / Head Tracking Offsets (clamped)
  const [pupilX, setPupilX] = useState(0);
  const [pupilY, setPupilY] = useState(0);
  const [headTiltX, setHeadTiltX] = useState(0);
  const [headTiltY, setHeadTiltY] = useState(0);
  const [isHoveringCta, setIsHoveringCta] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [activeTake, setActiveTake] = useState(0);
  const [isListening, setIsListening] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const TAKES = [
    {
      title: 'Monolith vs Microservices',
      quote: '"We wiped 60% of our Kubernetes microservices to deploy in 4 minutes."',
      score: '9.8',
    },
    {
      title: 'Enterprise Pipeline Trap',
      quote: '"Enterprise procurement committees debate forever. End-users expense a $19 tool in 10s."',
      score: '9.6',
    },
    {
      title: 'Zero Paid Ads Proof',
      quote: '"Engineers search GitHub for tools that fix terminal bottlenecks at 2 AM."',
      score: '9.7',
    },
  ];

  // Mouse & Gyroscope Look-At Physics
  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.35; // Target visor level

      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const distance = Math.hypot(dx, dy) || 1;

      // Elliptical clamping (max 15px pupil travel, max 14deg head pitch)
      const maxPupil = 15;
      const normX = dx / Math.max(distance, 140);
      const normY = dy / Math.max(distance, 140);

      setPupilX(normX * maxPupil);
      setPupilY(normY * maxPupil);
      setHeadTiltX(-normY * 10);
      setHeadTiltY(normX * 14);
    };

    // Mobile Device Orientation Gyroscope Tracking
    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedGamma = Math.max(-35, Math.min(35, e.gamma));
      const clampedBeta = Math.max(-25, Math.min(25, e.beta - 45));

      setPupilX((clampedGamma / 35) * 14);
      setPupilY((clampedBeta / 25) * 14);
      setHeadTiltX(-(clampedBeta / 25) * 8);
      setHeadTiltY((clampedGamma / 35) * 12);
    };

    // Mobile Touch Tracking
    const handleTouchMove = (e: TouchEvent) => {
      if (!e.touches[0] || !containerRef.current) return;
      const touch = e.touches[0];
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.35;

      const dx = touch.clientX - centerX;
      const dy = touch.clientY - centerY;
      const distance = Math.hypot(dx, dy) || 1;

      const normX = dx / Math.max(distance, 140);
      const normY = dy / Math.max(distance, 140);
      setPupilX(normX * 14);
      setPupilY(normY * 14);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    // Casual idle blinking cycle
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 4200);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      window.removeEventListener('touchmove', handleTouchMove);
      clearInterval(blinkInterval);
    };
  }, []);

  const handleTriggerTake = (idx: number) => {
    setActiveTake(idx);
    setIsListening(true);
    setTimeout(() => setIsListening(false), 800);
  };

  return (
    <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-2xl overflow-hidden relative">
        {/* Ambient Cyan & Cobalt Glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Column: 3D Cute AI Companion Bot (5 Cols) */}
          <div ref={containerRef} className="md:col-span-5 flex flex-col items-center text-center">
            <div className="relative group cursor-pointer w-full max-w-[280px]">
              {/* Cyan Aura / Core Pulse Glow */}
              <div
                className={`absolute inset-4 rounded-full transition-all duration-500 pointer-events-none ${
                  isHoveringCta || isListening
                    ? 'bg-cyan-500/35 blur-2xl scale-110'
                    : 'bg-cyan-500/15 blur-xl scale-100'
                }`}
              />

              {/* 3D Physical Head Container (Spring Physics Tilt) */}
              <div
                style={{
                  transform: `perspective(850px) rotateX(${headTiltX}deg) rotateY(${headTiltY}deg) scale(${
                    isHoveringCta ? '1.04' : '1.0'
                  })`,
                  transition: 'transform 0.15s cubic-bezier(0.2, 0, 0, 1)',
                }}
                className="relative w-full aspect-[1179/1365] select-none flex items-center justify-center animate-subtle-bob"
              >
                {/* 1. Transparent Glossy White Robot Body */}
                <img
                  src="/bot-companion-clean.png"
                  alt="VoiceSpread AI Director Bot"
                  className="w-full h-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,180,255,0.2)] pointer-events-none"
                  draggable={false}
                />

                {/* 2. Visor Container for Interactive Dotted Glowing Eyes */}
                {/* Visor Area: top ~22% to 48%, left ~32% to 76% */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Left Interactive Eye */}
                  <div
                    style={{
                      left: '44.5%',
                      top: '29.2%',
                      transform: `translate(-50%, -50%) translate(${pupilX}px, ${pupilY}px) scaleY(${
                        isBlinking ? '0.08' : '1.0'
                      })`,
                      transition: isBlinking ? 'transform 0.08s ease' : 'transform 0.08s ease-out',
                    }}
                    className="absolute w-[14%] aspect-[113/132]"
                  >
                    <img
                      src="/bot-eye-sprite.png"
                      alt="Left Eye"
                      className={`w-full h-full object-contain transition-all duration-200 ${
                        isHoveringCta || isListening
                          ? 'brightness-125 drop-shadow-[0_0_12px_#38bdf8]'
                          : 'drop-shadow-[0_0_6px_#0284c7]'
                      }`}
                      draggable={false}
                    />
                  </div>

                  {/* Right Interactive Eye */}
                  <div
                    style={{
                      left: '64.0%',
                      top: '29.2%',
                      transform: `translate(-50%, -50%) translate(${pupilX}px, ${pupilY}px) scaleY(${
                        isBlinking ? '0.08' : '1.0'
                      })`,
                      transition: isBlinking ? 'transform 0.08s ease' : 'transform 0.08s ease-out',
                    }}
                    className="absolute w-[14%] aspect-[113/132]"
                  >
                    <img
                      src="/bot-eye-sprite.png"
                      alt="Right Eye"
                      className={`w-full h-full object-contain transition-all duration-200 ${
                        isHoveringCta || isListening
                          ? 'brightness-125 drop-shadow-[0_0_12px_#38bdf8]'
                          : 'drop-shadow-[0_0_6px_#0284c7]'
                      }`}
                      draggable={false}
                    />
                  </div>
                </div>

                {/* Chest Arc Reactor Core Glow when Listening/Hovering */}
                <div
                  style={{ left: '53.8%', top: '71.2%' }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full pointer-events-none transition-all duration-300 ${
                    isListening || isHoveringCta
                      ? 'bg-cyan-400/40 blur-md scale-125'
                      : 'bg-cyan-400/10 blur-xs scale-100'
                  }`}
                />
              </div>

              {/* Status Pill Badge */}
              <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-700/80 text-xs font-mono text-slate-300 shadow-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>The Director is listening</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Conversion Closer (7 Cols) */}
          <div className="md:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400 bg-blue-950/70 border border-blue-800/60 px-2.5 py-1 rounded-md">
                Interactive Pre-Review
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Watch Your Spoken Takes Pass the Critic Gate
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Click any founder scenario to test how VoiceSpread evaluates narrative tension, mobile folds, and viral authority.
              </p>
            </div>

            {/* Scenario Toggles */}
            <div className="flex flex-wrap gap-2">
              {TAKES.map((t, idx) => (
                <button
                  key={idx}
                  onClick={() => handleTriggerTake(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTake === idx
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>

            {/* Active Take Card */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-slate-400 font-medium">Selected Founder Take:</span>
                <span className="font-mono font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-md">
                  ★ {TAKES[activeTake].score} / 10 Approved
                </span>
              </div>
              <p className="text-sm font-semibold text-white leading-relaxed font-sans">
                {TAKES[activeTake].quote}
              </p>
            </div>

            {/* CTA Button with Magnetic Proximity Reaction */}
            <div className="pt-2">
              <Link
                href="/signup?tier=pro"
                onMouseEnter={() => setIsHoveringCta(true)}
                onMouseLeave={() => setIsHoveringCta(false)}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/30 hover:shadow-2xl hover:shadow-blue-600/50 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 group"
              >
                <span>Start Your 14-Day Founder Trial</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
              <p className="text-[11px] text-slate-500 mt-2 font-mono">
                No credit card required • Telegram voice bot connects in 60s
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
