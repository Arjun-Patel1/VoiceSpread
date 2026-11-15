'use client';

import React, { useState, useEffect } from 'react';

interface VideoWalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VideoWalkthroughModal({ isOpen, onClose }: VideoWalkthroughModalProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const CHAPTERS = [
    {
      time: '00:00 - 00:25',
      title: '01 Spoken Voice Intake on Telegram',
      caption: 'Founder records a 45-second raw voice memo on Telegram while walking: "Hey, yesterday we ripped out our Kafka cluster because p99 latency spiked..."',
      action: 'Voice Intake',
    },
    {
      time: '00:25 - 00:50',
      title: '02 Acoustic Engine & Anti-Slop Gate',
      caption: 'Sub-second acoustic parser strips umms and filler pauses, resolves technical metrics, and runs dual-pass evaluation (Score: 9.4/10; 0 AI cliches detected).',
      action: 'Critic Gate',
    },
    {
      time: '00:50 - 01:15',
      title: '03 Deterministic 1080×1350 Vector PDF Synthesis',
      caption: 'Satori vector PDF engine renders high-density typographic slides with exact 4:5 mobile aspect ratio and 0px canvas overflow.',
      action: 'Vector PDF Engine',
    },
    {
      time: '01:15 - 01:30',
      title: '04 One-Tap Approval & 𝕏 Omnichannel Sync',
      caption: 'Telegram review card generated with 1-tap Approve button. Carousel publishes automatically to LinkedIn and paired technical thread syncs to 𝕏.',
      action: 'Published Live',
    },
  ];

  // Auto-progress chapters when playing
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveChapter((c) => (c + 1) % CHAPTERS.length);
          return 0;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, CHAPTERS.length]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-white">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              90-Second Product Walkthrough • Video Demo
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer text-sm"
          >
            ✕
          </button>
        </div>

        {/* Video Canvas / Screen Simulation */}
        <div className="relative aspect-video bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex flex-col justify-between overflow-hidden">
          {/* Subtle Ambient Radial */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Info Bar */}
          <div className="relative z-10 flex items-center justify-between text-xs font-mono">
            <span className="px-2.5 py-1 rounded-md bg-blue-500/20 text-cyan-300 border border-blue-500/30 font-bold">
              {CHAPTERS[activeChapter].action}
            </span>
            <span className="text-slate-400">Step {activeChapter + 1} of 4</span>
          </div>

          {/* Center Visual Mock */}
          <div className="relative z-10 my-auto text-center space-y-3 px-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-2xl text-blue-400 shadow-lg shadow-blue-500/10">
              {activeChapter === 0 && '🎙️'}
              {activeChapter === 1 && '⚡'}
              {activeChapter === 2 && '📑'}
              {activeChapter === 3 && '🚀'}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              {CHAPTERS[activeChapter].title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              {CHAPTERS[activeChapter].caption}
            </p>
          </div>

          {/* Bottom Captions Box (AI Crawlers Index Text) */}
          <div className="relative z-10 rounded-xl bg-slate-950/90 border border-slate-800 p-3 text-xs font-mono text-cyan-300 flex items-start gap-2">
            <span className="text-slate-500 flex-shrink-0 font-bold">[CC]:</span>
            <span className="line-clamp-2">{CHAPTERS[activeChapter].caption}</span>
          </div>
        </div>

        {/* Playback Controls & Chapter Rail */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 space-y-3">
          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-100"
              style={{ width: `${((activeChapter * 100) + progress) / CHAPTERS.length}%` }}
            />
          </div>

          {/* Chapter Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveChapter(idx);
                  setProgress(0);
                }}
                className={`text-left p-2 rounded-lg border text-[11px] transition cursor-pointer ${
                  activeChapter === idx
                    ? 'bg-blue-600/20 border-blue-500/50 text-white font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-mono text-[9px] text-slate-500">{ch.time}</div>
                <div className="truncate mt-0.5">{ch.title.split(' ').slice(1).join(' ')}</div>
              </button>
            ))}
          </div>

          {/* Bottom Controls */}
          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isPlaying ? '⏸ Pause' : '▶ Play'}</span>
            </button>
            <div className="text-[11px] font-mono text-slate-500">
              Total Duration: 01:30 • 1080p HD
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

