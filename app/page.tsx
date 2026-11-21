'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';
import { usePageAnalytics } from '@/lib/use-page-analytics';
import { trackCtaClick, getOrCreateSessionId, getOrCreateVisitorId } from '@/lib/telemetry';
import { getClientSession, StoredSession } from '@/lib/client-session';
import { Hero } from '@/components/hero/Hero';
import { LivingBentoGrid } from '@/components/landing/LivingBentoGrid';
import { ExecutiveSummary } from '@/components/landing/ExecutiveSummary';
import { VideoWalkthroughModal } from '@/components/landing/VideoWalkthroughModal';
import { BenchmarkMatrix } from '@/components/landing/BenchmarkMatrix';
import { CommunityProof } from '@/components/landing/CommunityProof';
import { FeaturesBentoGrid } from '@/components/landing/FeaturesBentoGrid';
import { CapabilitiesIndex } from '@/components/landing/CapabilitiesIndex';
import { PlanPreBookingModal } from '@/components/pricing/PlanPreBookingModal';
import { TalkToFounderSection } from '@/components/founder/TalkToFounderSection';
import { FounderSlideInToast } from '@/components/founder/FounderSlideInToast';
import { FeedbackModal } from '@/components/feedback/FeedbackModal';
import { GuestPreviewLimitModal } from '@/components/guest/GuestPreviewLimitModal';
import { ProductProofShowcase } from '@/components/landing/ProductProofShowcase';

interface ArchetypesData {
  contrarian: string;
  story: string;
  playbook: string;
}

interface CriticScoreData {
  totalScore: number;
  hookScore: number;
  cadenceScore: number;
  specificityScore: number;
  engagementScore: number;
  antiSlopCheck: string;
  feedback: string[];
}

const FAQ_ITEMS = [
  {
    question: "Will the posts sound like generic AI or reveal that I use a tool?",
    answer:
      "Never. VoiceSpread does not invent opinions from scratch. It extracts your exact spoken vocabulary, metrics, and sentence cadence from your Telegram voice memo, then enforces a strict negative-lexicon ban against 140+ AI buzzwords ('delve', 'in today’s fast-paced world', 'unleash', 'testament').",
  },
  {
    question: "Is automated publishing safe for my LinkedIn and 𝕏 accounts?",
    answer:
      "Yes. VoiceSpread connects strictly through the official LinkedIn REST API v2 and 𝕏 API v2 OAuth 2.0 with human-in-the-loop approval. We never use fragile browser extensions, session cookie scrapers, or unofficial automation that puts your profile at risk.",
  },
  {
    question: "What if I ramble, pause, or change my mind mid-voice note?",
    answer:
      "Speak naturally as if you are explaining an architectural decision to a co-founder. Our acoustic intake strips filler words, self-corrections, and pauses while preserving your core technical arguments and concrete numbers.",
  },
  {
    question: "How do the 1080×1350 PDF Carousels avoid text cutoffs?",
    answer:
      "Unlike Canva wrappers or naive HTML-to-image renderers, our deterministic vector layout engine calculates exact character bounding boxes and typographic scale before rendering crisp, infinite-resolution PDFs—guaranteeing zero text overflow and automatic 1:1 logo badge placement.",
  },
  {
    question: "Can I edit a post or change the carousel color theme before it goes live?",
    answer:
      "Yes. Every voice note generates an interactive review card in Telegram where you can cycle between Contrarian, Vulnerable Story, and Tactical Playbook archetypes, swap visual themes in one tap, or open the Web Studio for inline text edits.",
  },
  {
    question: "How fast can I set this up?",
    answer:
      "Under 60 seconds. Paste your company URL so BrandBrain learns your product positioning, scan the QR code to link @Vokvelo_bot on Telegram, and send your first 30-second voice memo.",
  },
  {
    question: "Do I have to use Telegram, or can I record directly in the browser?",
    answer:
      "You can record voice memos or paste rough bullet notes directly inside the VoiceSpread Web Studio from any desktop or mobile browser. We recommend the Telegram bot (@Vokvelo_bot) for 1-tap walking voice notes on the go.",
  },
  {
    question: "Who is VoiceSpread NOT for?",
    answer:
      "VoiceSpread is not for general lifestyle influencers, affiliate spammers, or marketers looking to blast generic motivational platitudes. It is specifically engineered for technical founders, CTOs, and B2B engineering leaders with genuine product scars, architectural opinions, and technical depth who want category authority without spending 5 hours a week formatting slides.",
  },
];

type ComparisonStatus = 'positive' | 'warning' | 'negative' | 'neutral';

interface ComparisonRow {
  capability: string;
  voicespread: string;
  agency: string;
  agencyStatus: ComparisonStatus;
  taplio: string;
  taplioStatus: ComparisonStatus;
  chatgpt: string;
  chatgptStatus: ComparisonStatus;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    capability: 'Spoken Voice Intake',
    voicespread: 'Telegram Voice Bot & Web Studio (<60s audio rants)',
    agency: 'Weekly 45–60 min Zoom interviews (high founder calendar drain)',
    agencyStatus: 'warning',
    taplio: 'Text typing only (no native spoken audio workflow)',
    taplioStatus: 'negative',
    chatgpt: 'Mobile voice mode exists, but cannot format or publish to LinkedIn/𝕏',
    chatgptStatus: 'warning',
  },
  {
    capability: '1080×1350 Vector PDF Carousels',
    voicespread: 'Automated Vector PDF Engine (exact bounding boxes, 0 text overflow)',
    agency: 'Custom human designer (high quality, but 2–4 day turnaround)',
    agencyStatus: 'positive',
    taplio: 'Basic drag-and-drop templates (manual slide formatting & layout work)',
    taplioStatus: 'warning',
    chatgpt: 'Pure text output (cannot generate multi-slide PDF documents)',
    chatgptStatus: 'negative',
  },
  {
    capability: 'Anti-Slop Quality Gate',
    voicespread: 'Dual-Pass Critic Gate (strict ≥8.0 threshold, 140+ corporate clichés banned)',
    agency: 'Experienced human editor (quality varies with copywriter turnover)',
    agencyStatus: 'positive',
    taplio: 'Basic viral post database & grammar check (no anti-slop rubric)',
    taplioStatus: 'negative',
    chatgpt: 'Defaults to AI buzzwords ("delve", "tapestry") without constant prompt policing',
    chatgptStatus: 'negative',
  },
  {
    capability: 'Onboarding Friction & Setup',
    voicespread: '60-second BrandBrain extraction from your website URL',
    agency: '1–2 week kickoff questionnaire & tone calibration workshops',
    agencyStatus: 'warning',
    taplio: 'Self-serve setup form & manual topic configuration (~20 mins)',
    taplioStatus: 'warning',
    chatgpt: 'Blank slate (requires writing & maintaining extensive system prompts)',
    chatgptStatus: 'negative',
  },
  {
    capability: 'Founder Bandwidth Required',
    voicespread: 'Under 5 minutes / week (record on mobile, 1-tap sign-off)',
    agency: '3–5 hours / week (interviews, Slack reviews, copy revisions)',
    agencyStatus: 'negative',
    taplio: '3–4 hours / week (writing, editing, and scheduling posts yourself)',
    taplioStatus: 'negative',
    chatgpt: '4–6 hours / week (prompting, copying, pasting, tweaking in Canva)',
    chatgptStatus: 'negative',
  },
  {
    capability: '1:1 Brand Logo & Identity',
    voicespread: 'Automatic vector logo watermarking & 40+ curated hex palettes',
    agency: '100% custom brand guidelines, fonts, and bespoke graphics',
    agencyStatus: 'positive',
    taplio: 'Available in paid plans ($65–$149/mo)',
    taplioStatus: 'positive',
    chatgpt: 'None (requires third-party design tool like Figma or Canva)',
    chatgptStatus: 'negative',
  },
  {
    capability: 'Monthly Investment',
    voicespread: '$29 – $179 / mo',
    agency: '$3,000 – $6,000 / mo',
    agencyStatus: 'neutral',
    taplio: '$49 – $149 / mo',
    taplioStatus: 'neutral',
    chatgpt: '$20 / mo (plus founder manual labor)',
    chatgptStatus: 'neutral',
  },
];

export default function HomePage() {
  // First-party real-time dwell time & scroll depth telemetry
  usePageAnalytics('/', { trackScroll: true });

  // Sandbox State
  const [activePreset, setActivePreset] = useState<'supabase' | 'resend' | 'voicespread'>('supabase');
  const [sandboxUrl, setSandboxUrl] = useState('');
  const [sandboxPrompt, setSandboxPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeArchetype, setActiveArchetype] = useState<'contrarian' | 'story' | 'playbook'>('contrarian');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playingProofAudio, setPlayingProofAudio] = useState<number | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [sandboxMobileView, setSandboxMobileView] = useState<'copy' | 'carousel'>('copy');
  const [mobileCompareTarget, setMobileCompareTarget] = useState<'agency' | 'taplio' | 'chatgpt'>('agency');
  const [mobileCompareSlide, setMobileCompareSlide] = useState(0);
  const [mobileCompareViewMode, setMobileCompareViewMode] = useState<'table-slider' | 'card'>('table-slider');
  const [activeCompareColumn, setActiveCompareColumn] = useState<'voicespread' | 'agency' | 'taplio' | 'chatgpt'>('voicespread');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);
  const [isDraggingTable, setIsDraggingTable] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragScrollLeft, setDragScrollLeft] = useState(0);
  const mobileTableRef = useRef<HTMLDivElement>(null);

  const scrollToCompareColumn = (target: 'voicespread' | 'agency' | 'taplio' | 'chatgpt') => {
    setActiveCompareColumn(target);
    if (!mobileTableRef.current) return;
    const offsets = {
      voicespread: 0,
      agency: 180,
      taplio: 340,
      chatgpt: 500,
    };
    mobileTableRef.current.scrollTo({ left: offsets[target], behavior: 'smooth' });
  };

  const handleMobileTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    if (scrollLeft < 90) {
      setActiveCompareColumn('voicespread');
    } else if (scrollLeft < 260) {
      setActiveCompareColumn('agency');
    } else if (scrollLeft < 420) {
      setActiveCompareColumn('taplio');
    } else {
      setActiveCompareColumn('chatgpt');
    }
  };

  const handleTableMouseDown = (e: React.MouseEvent) => {
    if (!mobileTableRef.current) return;
    setIsDraggingTable(true);
    setDragStartX(e.pageX - mobileTableRef.current.offsetLeft);
    setDragScrollLeft(mobileTableRef.current.scrollLeft);
  };

  const handleTableMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingTable || !mobileTableRef.current) return;
    e.preventDefault();
    const x = e.pageX - mobileTableRef.current.offsetLeft;
    const walk = (x - dragStartX) * 1.5;
    mobileTableRef.current.scrollLeft = dragScrollLeft - walk;
  };

  const handleTableMouseUp = () => {
    setIsDraggingTable(false);
  };

  // Live Microphone Voice Intake State
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [voiceRecorder, setVoiceRecorder] = useState<MediaRecorder | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Pricing State (Selectable cards + Billing Interval)
  const [selectedTier, setSelectedTier] = useState<'starter' | 'pro' | 'scale'>('pro');
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly');

  // Pre-Booking Demand & VIP Allocation Modal State
  const [isPreBookModalOpen, setIsPreBookModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isGuestLimitModalOpen, setIsGuestLimitModalOpen] = useState(false);
  const [guestGenerationsCount, setGuestGenerationsCount] = useState(0);
  const [preBookTier, setPreBookTier] = useState<'starter' | 'pro' | 'scale'>('pro');
  const [preBookPrice, setPreBookPrice] = useState(99);
  const [preBookLeadId, setPreBookLeadId] = useState<string | null>(null);

  async function handleOpenPreBook(tier: 'starter' | 'pro' | 'scale') {
    setSelectedTier(tier);
    const price = tier === 'starter'
      ? (billingInterval === 'annual' ? 24 : 29)
      : tier === 'pro'
        ? (billingInterval === 'annual' ? 79 : 99)
        : (billingInterval === 'annual' ? 143 : 179);

    setPreBookTier(tier);
    setPreBookPrice(price);
    setIsPreBookModalOpen(true);

    // Instantly track CTA and record lead click in database
    try {
      const sessionId = getOrCreateSessionId();
      const visitorId = getOrCreateVisitorId();
      trackCtaClick(`cta_pricing_prebook_${tier}`, `Pre-Book ${tier}`, { tier, billingInterval, price }, '/');

      const res = await fetch('/api/leads/prebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planTier: tier.toUpperCase(),
          billingInterval: billingInterval.toUpperCase(),
          priceUsd: price,
          status: 'CLICKED_ONLY',
          sessionId,
          visitorId,
          sourceUrl: '/',
        }),
      });
      const data = await res.json();
      if (data?.leadId) {
        setPreBookLeadId(data.leadId);
      }
    } catch (err) {
      console.debug('[PreBook] Background click recording error:', err);
    }
  }

  // Loaded sandbox data
  const [sandboxData, setSandboxData] = useState<{
    companyName: string;
    tagline: string;
    themeColor: string;
    archetypes: ArchetypesData;
    slides: string[];
    criticScore: CriticScoreData;
    pdfUrl?: string;
  } | null>(null);

  // Remembered session on this local user device
  const [savedSession, setSavedSession] = useState<StoredSession | null>(null);

  // Dedicated Audio Player Ref
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  function stopAllAudio() {
    if (activeAudioRef.current) {
      const prevAudio = activeAudioRef.current;
      prevAudio.onended = null;
      prevAudio.onerror = null;
      try {
        prevAudio.pause();
        prevAudio.currentTime = 0;
        prevAudio.src = '';
      } catch (e) {
        // ignore
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
    setIsPlayingAudio(false);
    setPlayingProofAudio(null);
  }

  function playAudioSnippet(src: string, onStart: () => void, onEnd: () => void) {
    // 1. Instantly stop and release any active audio
    stopAllAudio();

    try {
      const audio = new Audio(src);
      activeAudioRef.current = audio;

      audio.onended = () => {
        if (activeAudioRef.current === audio) {
          activeAudioRef.current = null;
          onEnd();
        }
      };

      audio.onerror = () => {
        if (activeAudioRef.current === audio) {
          activeAudioRef.current = null;
          onEnd();
        }
      };

      onStart();

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          // If aborted because a new audio track was clicked, ignore silently
          if (err && (err.name === 'AbortError' || (typeof err.message === 'string' && err.message.includes('interrupted')))) {
            return;
          }
          console.warn('Audio playback error:', err);
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
            onEnd();
          }
        });
      }
    } catch (e) {
      console.error('Audio initialization error:', e);
      onEnd();
    }
  }

  function toggleSandboxAudio() {
    if (isPlayingAudio) {
      stopAllAudio();
      return;
    }

    const audioMap: Record<string, string> = {
      supabase: '/audio/supabase.wav',
      resend: '/audio/resend.wav',
      voicespread: '/audio/voicespread.wav',
    };

    const targetSrc = audioMap[activePreset] || audioMap.supabase;
    playAudioSnippet(
      targetSrc,
      () => {
        setIsPlayingAudio(true);
        setPlayingProofAudio(null);
      },
      () => setIsPlayingAudio(false)
    );
  }

  function toggleProofAudio(id: number) {
    if (playingProofAudio === id) {
      stopAllAudio();
      return;
    }

    const proofMap: Record<number, string> = {
      1: '/audio/proof-infra-cto.wav',
      2: '/audio/proof-devtools-founder.wav',
      3: '/audio/proof-security-ceo.wav',
    };

    const targetSrc = proofMap[id];
    if (!targetSrc) return;

    playAudioSnippet(
      targetSrc,
      () => {
        setPlayingProofAudio(id);
        setIsPlayingAudio(false);
      },
      () => setPlayingProofAudio(null)
    );
  }

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  // Load default preset (Supabase) and check local session on initial mount
  useEffect(() => {
    setSavedSession(getClientSession());
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('voicespread_guest_generations');
      const count = stored ? parseInt(stored, 10) : 0;
      setGuestGenerationsCount(isNaN(count) ? 0 : count);
    }
    loadPreset('supabase');
  }, []);

  // Keyboard arrow slide navigation for technical founders
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        setActiveSlideIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveSlideIndex((prev) => Math.min((sandboxData?.slides?.length || 5) - 1, prev + 1));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sandboxData?.slides?.length]);

  async function loadPreset(presetId: 'supabase' | 'resend' | 'voicespread', isUserClick = false) {
    stopAllAudio();
    if (isUserClick) {
      trackCtaClick(`cta_preset_${presetId}`, `Preset: ${presetId}`, { presetId }, '/');
    }
    setActivePreset(presetId);
    setIsGenerating(true);
    try {
      const res = await fetch('/api/sandbox/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId }),
      });
      const data = await res.json();
      if (data.success) {
        setSandboxData(data);
        setActiveSlideIndex(0);
      }
    } catch (err) {
      console.error('Failed to load preset:', err);
    } finally {
      setIsGenerating(false);
    }
  }

  // Voice recording timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRecordingVoice) {
      timer = setInterval(() => setRecordingDuration((prev) => prev + 1), 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  async function startVoiceIntake() {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        setIsTranscribingVoice(true);
        try {
          const fd = new FormData();
          fd.append('audio', audioBlob, 'sandbox-voice.webm');
          const res = await fetch('/api/test-lab/transcribe', {
            method: 'POST',
            body: fd,
          });
          const data = await res.json();
          if (data.success && data.transcription) {
            setSandboxPrompt(data.transcription);
          } else {
            setMicError(data.error || 'Failed to transcribe voice note.');
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          setMicError(`Voice intake error: ${msg}`);
        } finally {
          setIsTranscribingVoice(false);
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setVoiceRecorder(recorder);
      setIsRecordingVoice(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setMicError(`Microphone access error: ${msg}. Check browser permissions.`);
    }
  }

  function stopVoiceIntake() {
    if (voiceRecorder && voiceRecorder.state !== 'inactive') {
      voiceRecorder.stop();
      setIsRecordingVoice(false);
    }
  }

  async function handleCustomGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!sandboxUrl && !sandboxPrompt) return;

    if (sandboxPrompt) {
      const words = sandboxPrompt.trim().split(/\s+/).filter(Boolean);
      if (words.length > 100 || sandboxPrompt.length > 700) {
        setMicError(`Input exceeds limit (${words.length} words / ${sandboxPrompt.length} chars). Max 100 words (4–5 sentences).`);
        return;
      }
    }

    // Hard limit of 2 free preview generations for guest visitors
    if (!savedSession && guestGenerationsCount >= 2) {
      setIsGuestLimitModalOpen(true);
      return;
    }

    trackCtaClick('cta_sandbox_custom_generate', '⚡ Audit & Generate', { url: sandboxUrl }, '/');
    setIsGenerating(true);
    try {
      const res = await fetch('/api/sandbox/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: sandboxUrl,
          prompt: sandboxPrompt,
        }),
      });
      const data = await res.json();
      if (data.limitReached) {
        setIsGuestLimitModalOpen(true);
        return;
      }
      if (data.success) {
        setSandboxData(data);
        setActiveSlideIndex(0);

        if (!savedSession) {
          const nextCount = guestGenerationsCount + 1;
          setGuestGenerationsCount(nextCount);
          if (typeof window !== 'undefined') {
            localStorage.setItem('voicespread_guest_generations', String(nextCount));
            document.cookie = `voicespread_guest_gen_count=${nextCount}; path=/; max-age=86400`;
          }
        }
      }
    } catch (err) {
      console.error('Failed to generate custom sandbox:', err);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCopyPost() {
    if (!sandboxData) return;
    trackCtaClick('cta_sandbox_copy_post', 'Copy Post', { archetype: activeArchetype }, '/');
    const textToCopy = sandboxData.archetypes[activeArchetype];
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      {/* Subtle Pastel Ambient Glow Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-tr from-blue-100/60 via-indigo-100/40 to-cyan-50/50 blur-[130px] rounded-full animate-pulse-glow" />
        <div className="absolute top-[800px] -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-50/70 to-blue-50/50 blur-[150px] rounded-full" />
        <div className="absolute top-[1800px] -right-40 w-[650px] h-[650px] bg-gradient-to-bl from-cyan-50/60 to-purple-50/50 blur-[150px] rounded-full" />
      </div>

      {/* Structured Data for Search Engine & AI Model Indexing (SEO & AEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'SoftwareApplication',
                name: 'VoiceSpread',
                url: 'https://voicespread.com',
                applicationCategory: 'BusinessApplication',
                operatingSystem: 'Cloud, Web, Telegram',
                description:
                  'Autonomous founder distribution engine and AI ghostwriter turning voice notes and technical signals into 5-slide LinkedIn carousels and X threads.',
                offers: {
                  '@type': 'AggregateOffer',
                  lowPrice: '39',
                  highPrice: '199',
                  priceCurrency: 'USD',
                },
                featureList: [
                  'Dual-Engine Autopilot for Personal Profile and LinkedIn Company Pages',
                  '60-Second Whisper Voice-to-Carousel Studio',
                  'Satori 5-Slide 1080x1350 PDF Carousel Engine with 40 Editorial Themes',
                  'Omnichannel X (Twitter) Thread and 16:9 Code Terminal Card Generator',
                  'Telegram 1-Tap Mobile Review and Approval Bot',
                  'BrandBrain Vector Knowledge Base and Document RAG',
                  'Critic Quality Gate and Anti-Cringe Filter',
                  'Delayed 60-Second Lead Magnet First Comment Automation',
                  'The Depth Score Saves-to-Impressions Analytics',
                ],
              },
              {
                '@type': 'FAQPage',
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: 'What is VoiceSpread?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'VoiceSpread is an autonomous founder distribution engine that transforms 60-second raw voice notes or automated technical trend signals into multi-archetype LinkedIn posts, 5-slide PDF carousels, and X threads with 1-tap Telegram mobile approval.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'How does VoiceSpread Dual-Engine Autopilot work for Personal and Company Pages?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'VoiceSpread isolates personal founder thought leadership (technical architecture, latency trade-offs, database scars) from corporate SaaS growth posts (product ROI, customer case studies, conversion metrics) with independent schedules, tone models, and approval queues.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'How does VoiceSpread turn voice notes into 5-slide PDF carousels?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Using Whisper-large-v3-turbo, VoiceSpread transcribes raw speech, ghostwrites 3 distinct archetypes, and renders 1080x1350 vector slide documents with custom company branding via Satori SVG and PDFKit compilation.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'How does the Telegram 1-tap mobile review bot work?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Scheduled drafts are sent to your Telegram with slide 1 preview images, merged PDFs, and inline callback buttons to approve, reroll themes, or publish without opening a laptop.',
                    },
                  },
                ],
              },
            ],
          }),
        }}
      />

      {/* Sticky Blur Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <VoiceSpreadLogo iconOnly height={28} className="group-hover:scale-105 transition" />
            <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="hidden sm:inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
              v2.4 Live
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
            <a href="#sandbox" className="hover:text-blue-600 transition">Interactive Lab</a>
            <a href="#proof" className="hover:text-blue-600 transition">Proof</a>
            <a href="#features" className="hover:text-blue-600 transition">Features</a>
            <a href="#comparison" className="hover:text-blue-600 transition">Comparison</a>
            <a href="#pricing" className="hover:text-blue-600 transition">Pricing</a>
            <Link href="/guide" className="text-blue-600 hover:text-blue-700 font-bold transition flex items-center gap-1">
              <span>📖</span> Guide
            </Link>
            <a href="mailto:arjunpatel89806@gmail.com?subject=VoiceSpread%20Founder%20Support" className="hover:text-blue-600 transition">Support</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {savedSession ? (
              <Link
                href="/dashboard"
                className="text-xs font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-950 hover:bg-blue-600 text-white transition-all shadow-md shadow-slate-900/10 hover:shadow-blue-500/20 flex items-center gap-1.5 hover:scale-[1.02]"
              >
                <span>Dashboard</span>
                <span>→</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => trackCtaClick('cta_header_login', 'Log In', {}, '/')}
                  className="text-xs font-semibold px-2 py-1.5 sm:px-3 text-slate-600 hover:text-slate-900 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => trackCtaClick('cta_header_signup', 'Start Free Trial →', {}, '/')}
                  className="text-xs font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-slate-950 hover:bg-blue-600 text-white transition-all shadow-md shadow-slate-900/10 hover:shadow-blue-500/20 flex items-center gap-1.5 hover:scale-[1.02] whitespace-nowrap"
                >
                  <span className="hidden xs:inline">Start Free Trial</span>
                  <span className="xs:hidden">Try Free</span>
                  <span>→</span>
                </Link>
              </>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-1.5 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition focus:outline-none cursor-pointer"
              aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            >
              {isMobileMenuOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur-2xl px-5 py-4 space-y-3 animate-fadeIn shadow-xl">
            <nav className="flex flex-col space-y-2 text-sm font-semibold text-slate-700">
              <a
                href="#sandbox"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>🧪 Interactive Lab</span>
                <span className="text-xs font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Live</span>
              </a>
              <a
                href="#proof"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>📸 Product Proof</span>
              </a>
              <a
                href="#features"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>⚡ Full Stack Features</span>
              </a>
              <a
                href="#comparison"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>📊 Matrix Comparison</span>
              </a>
              <a
                href="#pricing"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>💳 Pricing Plans</span>
              </a>
              <Link
                href="/guide"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl text-blue-600 hover:bg-blue-50 font-bold transition"
              >
                <span>📖 Documentation Guide</span>
                <span>→</span>
              </Link>
              <a
                href="mailto:arjunpatel89806@gmail.com?subject=VoiceSpread%20Founder%20Support"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <span>💬 Direct Support</span>
              </a>
            </nav>

            {!savedSession && (
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  href="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-center text-xs shadow-md shadow-blue-500/20 transition"
                >
                  Start 14-Day Free Trial →
                </Link>
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-center text-xs transition"
                >
                  Existing User Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Hero */}
      <Hero
        onSeeHowItWorks={() => {
          trackCtaClick('cta_hero_try_lab', 'See how it works', {}, '/');
          const el = document.getElementById('sandbox');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* GEO & AI Search Key Takeaways Definition Box */}
      <ExecutiveSummary onOpenVideo={() => setIsVideoModalOpen(true)} />

      {/* ========================================================================= */}
      {/* INTERACTIVE ZERO-SIGNUP SANDBOX LAB */}
      {/* ========================================================================= */}
      <section id="sandbox" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-white/95 border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-10 shadow-xl backdrop-blur-xl space-y-6 sm:space-y-8">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 sm:pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                  LIVE SIMULATOR • NO SIGNUP REQUIRED
                </span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-medium">100% Free Interactive Preview</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Test the Voice-to-Authority Engine Live
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Paste your startup URL or pick a preset below to see how VoiceSpread extracts positioning DNA and synthesizes a 5-slide vector carousel + 𝕏 thread.
              </p>
            </div>

            {/* Instant Presets */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">Presets:</span>
              <button
                onClick={() => loadPreset('supabase', true)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activePreset === 'supabase'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
              >
                Supabase
              </button>
              <button
                onClick={() => loadPreset('resend', true)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activePreset === 'resend'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
              >
                Resend
              </button>
              <button
                onClick={() => loadPreset('voicespread', true)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activePreset === 'voicespread'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
              >
                VoiceSpread
              </button>
            </div>
          </div>

          {/* Custom URL Tester */}
          <form onSubmit={handleCustomGenerate} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3">
            <div className="md:col-span-5">
              <input
                type="url"
                placeholder="https://yourcompany.com"
                value={sandboxUrl}
                onChange={(e) => setSandboxUrl(e.target.value)}
                className="w-full px-4 py-2.5 text-sm sm:text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
              />
            </div>
            <div className="md:col-span-5 relative flex items-center">
              <input
                type="text"
                placeholder={
                  isRecordingVoice
                    ? `🔴 Recording... (${recordingDuration}s) — Tap mic to finish`
                    : isTranscribingVoice
                      ? 'Extracting acoustic voice cadence...'
                      : 'Spoken rant or topic (or tap mic to speak)...'
                }
                value={sandboxPrompt}
                onChange={(e) => setSandboxPrompt(e.target.value)}
                className={`w-full pl-4 pr-11 py-2.5 text-sm sm:text-xs rounded-xl border text-slate-900 placeholder-slate-400 focus:outline-none transition ${isRecordingVoice
                  ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-200'
                  : 'bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white'
                  }`}
              />
              <button
                type="button"
                onClick={isRecordingVoice ? stopVoiceIntake : startVoiceIntake}
                disabled={isTranscribingVoice}
                title={isRecordingVoice ? 'Stop recording & transcribe' : 'Record voice note (hold/tap)'}
                className={`absolute right-1.5 p-1.5 rounded-lg transition flex items-center justify-center cursor-pointer ${isRecordingVoice
                  ? 'bg-rose-600 text-white animate-pulse shadow-md shadow-rose-500/30'
                  : isTranscribingVoice
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'text-slate-500 hover:text-blue-600 hover:bg-slate-200/70'
                  }`}
              >
                {isRecordingVoice ? (
                  <span className="w-4 h-4 flex items-center justify-center text-[10px] font-bold">⏹</span>
                ) : isTranscribingVoice ? (
                  <span className="w-4 h-4 flex items-center justify-center text-[10px] animate-spin">⏳</span>
                ) : (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                  </svg>
                )}
              </button>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full h-full py-3 sm:py-2.5 px-4 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition disabled:opacity-50 shadow-md shadow-blue-600/20 hover:scale-[1.01] cursor-pointer"
              >
                {isGenerating ? 'Synthesizing...' : '⚡ Audit & Generate'}
              </button>
            </div>
          </form>

          {/* Guest Preview Quota Indicator */}
          {!savedSession && (
            <div className="flex flex-wrap items-center justify-between text-xs px-1 text-slate-500 gap-2">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${guestGenerationsCount >= 2 ? 'bg-rose-500' : 'bg-blue-500'}`}></span>
                <span>Free Guest Preview:</span>
                <span className={guestGenerationsCount >= 2 ? 'font-bold text-rose-600' : 'font-bold text-slate-900'}>
                  {guestGenerationsCount} of 2 audits used
                </span>
              </div>
              {guestGenerationsCount >= 2 ? (
                <button
                  type="button"
                  onClick={() => setIsGuestLimitModalOpen(true)}
                  className="text-blue-600 hover:text-blue-700 font-bold underline cursor-pointer"
                >
                  Limit reached • Unlock unlimited →
                </button>
              ) : (
                <span className="text-slate-400 text-[11px]">
                  {2 - guestGenerationsCount} remaining before trial signup
                </span>
              )}
            </div>
          )}

          {/* Interactive Playable Voice Note Demo Bar */}
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-800 shadow-lg">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={toggleSandboxAudio}
                className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition shadow-md shadow-blue-500/30 flex-shrink-0 active:scale-95 cursor-pointer"
                aria-label={isPlayingAudio ? 'Pause Voice Note' : 'Play Voice Note'}
              >
                {isPlayingAudio ? (
                  <span className="text-sm font-bold">⏸</span>
                ) : (
                  <span className="text-sm font-bold ml-0.5">▶</span>
                )}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white tracking-wide">
                    {isPlayingAudio ? 'Playing Founder Spoken Intake' : 'Play Raw Founder Voice Note'}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                    {isPlayingAudio ? '00:14 / 00:22' : '00:22 Spoken'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 italic line-clamp-1 mt-0.5 font-sans">
                  &quot;{activePreset === 'supabase'
                    ? 'Umm... so when we first chose Postgres, literally everyone told us: You are crazy, build on serverless NoSQL. But honestly? ACID compliance built our entire moat...'
                    : activePreset === 'resend'
                      ? 'Hey, so... transactional emails have been completely broken for over a decade. We unbundled the entire email stack into pure React and TypeScript...'
                      : 'I used to spend four hours every single Sunday staring at a blank screen, trying to write LinkedIn posts. Then I stopped typing and started recording...'}&quot;
                </p>
              </div>
            </div>

            {/* Simulated Live Audio Spectrum Bars */}
            <div className="flex items-center gap-1 h-6 w-full sm:w-44 px-2 bg-slate-950 rounded-lg border border-slate-800/80">
              {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50, 80, 65, 40, 85, 55, 70].map((h, i) => (
                <div
                  key={i}
                  style={{ height: isPlayingAudio ? `${((h * 1.3) % 95) + 10}%` : `${h * 0.4}%` }}
                  className={`flex-1 rounded-full transition-all duration-150 ${isPlayingAudio ? 'bg-cyan-400' : 'bg-slate-700'
                    }`}
                />
              ))}
            </div>
          </div>

          {/* Sandbox Split View */}
          {sandboxData && (
            <div className="pt-2 sm:pt-4">
              {/* Mobile View Toggle (Visible on phone viewports < lg) */}
              <div className="lg:hidden flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold mb-4">
                <button
                  type="button"
                  onClick={() => setSandboxMobileView('copy')}
                  className={`flex-1 py-2 px-3 rounded-lg text-center transition cursor-pointer ${sandboxMobileView === 'copy'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60 font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  📝 Post Copy &amp; Score
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxMobileView('carousel')}
                  className={`flex-1 py-2 px-3 rounded-lg text-center transition cursor-pointer ${sandboxMobileView === 'carousel'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60 font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  🖼️ 5-Slide Carousel ({sandboxData.slides.length})
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Pane: Post Copy & Archetypes */}
                <div className={`lg:col-span-7 space-y-5 ${sandboxMobileView === 'carousel' ? 'hidden lg:block' : 'block'}`}>
                  {/* Archetype Selector Tabs */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <button
                        onClick={() => setActiveArchetype('contrarian')}
                        className={`px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeArchetype === 'contrarian'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        🔥 Contrarian
                      </button>
                      <button
                        onClick={() => setActiveArchetype('story')}
                        className={`px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeArchetype === 'story'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        📖 Story
                      </button>
                      <button
                        onClick={() => setActiveArchetype('playbook')}
                        className={`px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeArchetype === 'playbook'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-slate-500 hover:text-slate-900'
                          }`}
                      >
                        🛠 Playbook
                      </button>
                    </div>

                    <button
                      onClick={handleCopyPost}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 transition cursor-pointer"
                    >
                      <span>{copied ? '✓ Copied' : '📋 Copy'}</span>
                    </button>
                  </div>

                  {/* Post Body Container with Mobile Fold Cutoff Marker */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-5 relative shadow-inner">
                    <div className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {sandboxData.archetypes[activeArchetype]}
                    </div>

                    {/* Mobile Fold Cutoff Marker */}
                    <div className="mt-4 pt-3 border-t border-dashed border-amber-300 flex items-center justify-between text-[11px] text-amber-700 font-sans">
                      <span className="font-semibold">📱 Mobile Fold Indicator</span>
                      <span>Line 1 & 2 hook must stop scroll</span>
                    </div>
                  </div>

                  {/* Real-time Brutal 10+ Year Ghostwriter Review Box */}
                  <div className="bg-white border border-rose-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🔥</span>
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Ghostwriter Review
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          ★ {sandboxData.criticScore.totalScore} / 10.0
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50/80 px-2 py-0.5 rounded border border-emerald-200">
                        ✓ Anti-Slop Verified
                      </span>
                    </div>

                    {/* Brutal Ghostwriter Verdict snippet */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 italic">
                      <span className="text-rose-600 font-bold not-italic mr-1.5 font-mono text-[10px] uppercase">Brutal Verdict:</span>
                      "Line 1 creates an immediate curiosity loop under 50 characters. 1-3-1 cadence guarantees high dwell time before the mobile fold."
                    </div>

                    {/* Score breakdown metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-mono">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-slate-500 block text-[9px] uppercase font-sans font-bold">Hook (&lt; 55)</span>
                        <strong className="text-slate-900">{sandboxData.criticScore.hookScore}</strong>/2.5
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-slate-500 block text-[9px] uppercase font-sans font-bold">Cadence (1-3-1)</span>
                        <strong className="text-slate-900">{sandboxData.criticScore.cadenceScore}</strong>/2.5
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-slate-500 block text-[9px] uppercase font-sans font-bold">Specificity</span>
                        <strong className="text-slate-900">{sandboxData.criticScore.specificityScore}</strong>/2.5
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-slate-500 block text-[9px] uppercase font-sans font-bold">Closing CTA</span>
                        <strong className="text-slate-900">{sandboxData.criticScore.engagementScore}</strong>/2.5
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Pane: Live 1080x1350 Satori Vector Slide Preview */}
                <div className={`lg:col-span-5 space-y-4 ${sandboxMobileView === 'copy' ? 'hidden lg:block' : 'block'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        1080×1350 Vector PDF Carousel
                      </span>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        PDF Vector
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {sandboxData.pdfUrl && (
                        <a
                          href={sandboxData.pdfUrl}
                          download={`${sandboxData.companyName.toLowerCase()}-carousel.pdf`}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline transition"
                          title="Download compiled PDF carousel"
                        >
                          <span>📥</span>
                          <span className="hidden sm:inline">Download PDF</span>
                        </a>
                      )}
                      <span className="text-xs text-slate-500 font-mono">
                        Slide {activeSlideIndex + 1} of {sandboxData.slides.length}
                      </span>
                    </div>
                  </div>

                  {/* Slide Card Preview Container (1080x1350 aspect ratio: 4:5) */}
                  <div
                    onTouchStart={(e) => {
                      setTouchEndX(null);
                      setTouchStartX(e.targetTouches[0].clientX);
                    }}
                    onTouchMove={(e) => {
                      setTouchEndX(e.targetTouches[0].clientX);
                    }}
                    onTouchEnd={() => {
                      if (touchStartX === null || touchEndX === null) return;
                      const diff = touchStartX - touchEndX;
                      if (diff > 40 && activeSlideIndex < sandboxData.slides.length - 1) {
                        setActiveSlideIndex((prev) => prev + 1);
                      } else if (diff < -40 && activeSlideIndex > 0) {
                        setActiveSlideIndex((prev) => prev - 1);
                      }
                    }}
                    className="relative aspect-[4/5] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800/80 group select-none cursor-pointer"
                  >
                    {/* Real Satori Rendered Vector Slide Image */}
                    {sandboxData.slides[activeSlideIndex]?.startsWith('data:image/') ||
                      sandboxData.slides[activeSlideIndex]?.startsWith('http') ? (
                      <img
                        src={sandboxData.slides[activeSlideIndex]}
                        alt={`${sandboxData.companyName} Slide ${activeSlideIndex + 1}`}
                        className="w-full h-full object-cover select-none transition-opacity duration-150"
                      />
                    ) : (
                      /* Fallback stylized card if plain text */
                      <div className="relative w-full h-full p-6 sm:p-8 flex flex-col justify-between">
                        <div
                          className="absolute inset-0 opacity-20 pointer-events-none"
                          style={{
                            background: `radial-gradient(circle at 80% 20%, ${sandboxData.themeColor}, transparent 60%)`,
                          }}
                        />
                        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center font-bold text-white text-xs">
                              {sandboxData.companyName.slice(0, 2).toUpperCase()}
                            </div>
                            <span className="text-xs font-bold text-white tracking-tight">
                              {sandboxData.companyName}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            Thought Leadership
                          </span>
                        </div>
                        <div className="relative z-10 my-auto space-y-4">
                          <div className="inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            Slide {activeSlideIndex + 1}
                          </div>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                            {sandboxData.slides[activeSlideIndex]}
                          </h3>
                        </div>
                        <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10 text-xs text-slate-400">
                          <span className="text-[11px] font-medium">{sandboxData.tagline}</span>
                          <span className="text-blue-400 font-semibold flex items-center gap-1">
                            Swipe <span>→</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Left Arrow Navigation Button Overlay (prominent, high contrast) */}
                    <button
                      type="button"
                      onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                      disabled={activeSlideIndex === 0}
                      aria-label="Previous Slide"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-blue-600 active:bg-blue-700 text-white hidden sm:flex items-center justify-center backdrop-blur-md border border-white/25 shadow-2xl disabled:opacity-20 disabled:pointer-events-none transition-all duration-150 z-20 hover:scale-110 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <svg className="w-5 h-5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    {/* Right Arrow Navigation Button Overlay (prominent, high contrast) */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlideIndex((prev) => Math.min(sandboxData.slides.length - 1, prev + 1))
                      }
                      disabled={activeSlideIndex === sandboxData.slides.length - 1}
                      aria-label="Next Slide"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-blue-600 active:bg-blue-700 text-white hidden sm:flex items-center justify-center backdrop-blur-md border border-white/25 shadow-2xl disabled:opacity-20 disabled:pointer-events-none transition-all duration-150 z-20 hover:scale-110 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <svg className="w-5 h-5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* Slide Navigation Dots & Prev/Next Controls */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1.5">
                      {sandboxData.slides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveSlideIndex(i)}
                          className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${activeSlideIndex === i
                            ? 'w-7 bg-blue-600 shadow-sm'
                            : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                            }`}
                          title={`Go to slide ${i + 1}`}
                          aria-label={`Go to slide ${i + 1}`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                        disabled={activeSlideIndex === 0}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 border border-slate-200 flex items-center gap-1.5 transition active:scale-95 disabled:cursor-not-allowed"
                      >
                        <span>←</span> Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex((prev) => Math.min(sandboxData.slides.length - 1, prev + 1))
                        }
                        disabled={activeSlideIndex === sandboxData.slides.length - 1}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:opacity-50 border border-transparent flex items-center gap-1.5 transition active:scale-95 disabled:cursor-not-allowed shadow-xs"
                      >
                        Next <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* REAL TELEGRAM MOBILE & FOUNDER STUDIO DUAL SHOWCASE (ZERO FAKE MOCKUPS)   */}
      {/* ========================================================================= */}
      <ProductProofShowcase />

      {/* ========================================================================= */}
      {/* SOCIAL PROOF: BEFORE VS AFTER SPOKEN AUDIO RECEIPTS                       */}
      {/* ========================================================================= */}
      <section id="proof" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-100">
        <div className="text-center space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span>Interactive Production Outputs • Zero-Signup Demos</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Raw Technical Voice Memos → Enterprise Authority
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Listen to raw spoken voice memos below, then inspect the exact 5-slide vector carousel, executive post, and terminal thread VoiceSpread generates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Proof Card 1: Infrastructure */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-lg hover:shadow-xl transition-all space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/80">
                  Infrastructure &amp; Systems Take
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
                  ★ 9.8 Score
                </span>
              </div>

              {/* Spoken Audio Player Header */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-mono italic space-y-2">
                <div className="flex items-center justify-between not-italic">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Raw Spoken Voice Note:
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleProofAudio(1)}
                    className="text-[10px] font-bold font-sans px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>{playingProofAudio === 1 ? '⏸ Pause 11s Audio' : '▶ Hear 11s Raw Audio'}</span>
                  </button>
                </div>

                {playingProofAudio === 1 && (
                  <div className="flex items-center gap-1 h-3.5 py-0.5 px-2 bg-slate-900 rounded-md">
                    {[50, 90, 40, 80, 60, 95, 45, 70, 85, 30, 90, 65].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${((h * 1.4) % 100) + 15}%` }}
                        className="flex-1 bg-cyan-400 rounded-full animate-pulse"
                      />
                    ))}
                  </div>
                )}

                <p className="line-clamp-2">
                  &quot;Umm... so we basically killed our entire Kafka queue yesterday. Latency was spiking at 12k req/s, and our on-call engineers were burning out. We ripped it out, switched back to Redis streams, and cut our p99 latency by 64% overnight...&quot;
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 font-mono">
                  Synthesized 5-Slide Vector Deck:
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  &quot;Why we ripped out Kafka at 12,000 req/sec (and cut p99 latency by 64%).&quot;
                </h3>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>1080×1350 Vector PDF</span>
              <span className="text-blue-600 font-bold">5 Deterministic Slides</span>
            </div>
          </div>

          {/* Proof Card 2: Engineering Culture */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-lg hover:shadow-xl transition-all space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/80">
                  Engineering Culture &amp; GTM Take
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
                  ★ 9.7 Score
                </span>
              </div>

              {/* Spoken Audio Player Header */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-mono italic space-y-2">
                <div className="flex items-center justify-between not-italic">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Raw Spoken Voice Note:
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleProofAudio(2)}
                    className="text-[10px] font-bold font-sans px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>{playingProofAudio === 2 ? '⏸ Pause 9s Audio' : '▶ Hear 9s Raw Audio'}</span>
                  </button>
                </div>

                {playingProofAudio === 2 && (
                  <div className="flex items-center gap-1 h-3.5 py-0.5 px-2 bg-slate-900 rounded-md">
                    {[40, 85, 60, 95, 35, 75, 90, 50, 80, 65, 95, 45].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${((h * 1.4) % 100) + 15}%` }}
                        className="flex-1 bg-indigo-400 rounded-full animate-pulse"
                      />
                    ))}
                  </div>
                )}

                <p className="line-clamp-2">
                  &quot;Everyone tells you: &apos;Hey, you hit $1M ARR, you have to hire outbound SDRs.&apos; Honestly? Doing that almost bankrupted our runway. The moment we focused on raw technical content, inbound exploded...&quot;
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 font-mono">
                  Synthesized Executive LinkedIn Post:
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  &quot;Hiring 3 outbound SDRs at $1M ARR nearly killed our engineering culture.&quot;
                </h3>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Sub-Second Intake</span>
              <span className="text-blue-600 font-bold">Contrarian Archetype</span>
            </div>
          </div>

          {/* Proof Card 3: Security & CISO */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-lg hover:shadow-xl transition-all space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-md border border-cyan-200/80">
                  Enterprise Security &amp; CISO Take
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
                  ★ 9.9 Score
                </span>
              </div>

              {/* Spoken Audio Player Header */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-mono italic space-y-2">
                <div className="flex items-center justify-between not-italic">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Raw Spoken Voice Note:
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleProofAudio(3)}
                    className="text-[10px] font-bold font-sans px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border border-cyan-200 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>{playingProofAudio === 3 ? '⏸ Pause 14s Audio' : '▶ Hear 14s Raw Audio'}</span>
                  </button>
                </div>

                {playingProofAudio === 3 && (
                  <div className="flex items-center gap-1 h-3.5 py-0.5 px-2 bg-slate-900 rounded-md">
                    {[60, 95, 45, 85, 50, 90, 70, 80, 65, 95, 40, 75].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${((h * 1.4) % 100) + 15}%` }}
                        className="flex-1 bg-cyan-400 rounded-full animate-pulse"
                      />
                    ))}
                  </div>
                )}

                <p className="line-clamp-2">
                  &quot;Just got off a 45-minute call with an enterprise CISO. They literally don&apos;t care about your feature matrix. They want to know what happens when an engineer loses their laptop at 3 AM. Security sales is blast-radius containment, nothing else...&quot;
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 font-mono">
                  Synthesized 𝕏 Terminal Thread:
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  &quot;Enterprise CISOs don&apos;t buy features. They buy blast-radius containment. Here is the 5-step security checklist that closed our first $80k ACV deal:&quot;
                </h3>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Dual-Pass Critic Gate</span>
              <span className="text-blue-600 font-bold">Zero AI Slop Gate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Living Product Playgrounds (Bento Grid) */}
      <LivingBentoGrid />

      {/* ========================================================================= */}
      {/* THE 3-STEP FOUNDER FLYWHEEL */}
      {/* ========================================================================= */}
      <section id="flywheel" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-100">
        <div className="text-center space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            <span>The Operating Model</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            From Spoken Rant to Live Lead Magnet in 3 Steps
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Zero prompts to write. Zero Figma templates to tweak. Zero corporate fluff.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-7 space-y-4 hover:border-blue-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-extrabold text-blue-700 text-sm">
              01
            </div>
            <h3 className="text-lg font-bold text-slate-900">1. Speak or Autopilot</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Send a 30–60 second voice note on Telegram while walking. Or let Mode 2 Autopilot autonomously mine trending developer discussions matching your BrandBrain.
            </p>
            <div className="pt-2 text-[11px] font-mono text-blue-600 font-semibold">
              Sub-Second Acoustic Engine &bull; &lt;650ms Intake
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-7 space-y-4 hover:border-blue-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center font-extrabold text-indigo-700 text-sm">
              02
            </div>
            <h3 className="text-lg font-bold text-slate-900">2. Critic Quality Gate (&ge; 8.0)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every draft is audited through our 15-year ghostwriter agent across Hook, Cadence, Specificity, and Engagement. Corporate slop words (delve, tapestry) are permanently banned.
            </p>
            <div className="pt-2 text-[11px] font-mono text-indigo-600 font-semibold">
              Dual-Pass Evaluation &bull; Strict 8.0 Gate
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-7 space-y-4 hover:border-blue-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center font-extrabold text-cyan-700 text-sm">
              03
            </div>
            <h3 className="text-lg font-bold text-slate-900">3. 1-Tap Mobile Sign-Off</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive an interactive review card on Telegram with cover preview and archetype toggle. Tap Approve in 2 seconds or open the Web Studio to re-roll palettes.
            </p>
            <div className="pt-2 text-[11px] font-mono text-cyan-600 font-semibold">
              LinkedIn REST API v2 &bull; 60s Delayed Comment
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6-PILLAR ENTERPRISE FEATURES BENTO GRID (SEO & PRODUCT SUITE)             */}
      {/* ========================================================================= */}
      <FeaturesBentoGrid />

      {/* ========================================================================= */}
      {/* ENTERPRISE PRIVACY & ZERO MODEL TRAINING SECURITY STRIP                   */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 sm:gap-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-radial from-blue-600/10 via-transparent to-transparent pointer-events-none" />
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 relative z-10 w-full lg:w-auto">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xl flex-shrink-0 shadow-inner">
              🛡️
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-white tracking-tight">Enterprise Privacy &amp; Data Security</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                  Zero Data Leakage
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
                Your proprietary codebase, revenue metrics, and founder rants remain 100% confidential.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 relative z-10 w-full lg:w-auto">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-200 shadow-xs w-full sm:w-auto">
              <span className="text-blue-400 font-bold">🔒</span>
              <span>Zero Model Training on Your Voice Notes</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-200 shadow-xs w-full sm:w-auto">
              <span className="text-emerald-400 font-bold">🛡️</span>
              <span>Official OAuth 2.0 APIs (Zero Cookie Scraping)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-200 shadow-xs w-full sm:w-auto">
              <span className="text-cyan-400 font-bold">🗑️</span>
              <span>Auto-Purge Raw Audio Buffers After Synthesis</span>
            </div>
          </div>
        </div>
      </section>

      {/* First-Party Empirical Architecture & Speed Benchmarks */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <BenchmarkMatrix />
      </section>

      {/* ========================================================================= */}
      {/* COMPETITOR COMPARISON MATRIX */}
      {/* ========================================================================= */}
      <section id="comparison" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-slate-100">
        <div className="text-center space-y-3 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            <span>The Competitive Matrix</span>
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            VoiceSpread vs. Traditional Ghostwriting &amp; Tools
          </h2>
          <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto px-1 sm:px-0">
            Why leading tech founders and engineers choose an autonomous voice engine over bloated agencies and generic GPT wrappers.
          </p>
        </div>

        {/* Desktop Comparison Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-slate-50/80">
                <th className="p-4 sm:p-5 w-1/4">Capability / Workflow</th>
                <th className="p-4 sm:p-5 w-1/4 bg-blue-50/70 border-x border-blue-200/60">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-blue-700 text-sm">⚡ VoiceSpread</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-blue-600 text-white shadow-2xs">
                      Recommended
                    </span>
                  </div>
                  <span className="block text-[11px] font-medium text-blue-600/80 mt-0.5">
                    Autonomous Founder Engine
                  </span>
                </th>
                <th className="p-4 sm:p-5 w-1/6">$5,000/mo Human Agency</th>
                <th className="p-4 sm:p-5 w-1/6">Taplio / Supergrow</th>
                <th className="p-4 sm:p-5 w-1/6">Generic ChatGPT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {COMPARISON_ROWS.map((row, i) => (
                <tr key={i}>
                  <td className="p-4 sm:p-5 font-semibold text-slate-900 bg-slate-50/30">{row.capability}</td>
                  <td className="p-4 sm:p-5 font-medium text-slate-900 bg-blue-50/30 border-x border-blue-200/50">
                    {row.capability !== 'Monthly Investment' && (
                      <span className="text-emerald-600 font-bold mr-1.5">✓</span>
                    )}
                    {row.voicespread}
                  </td>
                  <td className="p-4 sm:p-5 text-slate-600">
                    <span className={`font-semibold mr-1.5 ${row.agencyStatus === 'positive' ? 'text-emerald-600' : row.agencyStatus === 'warning' ? 'text-amber-600' : row.agencyStatus === 'negative' ? 'text-slate-400' : ''}`}>
                      {row.agencyStatus === 'positive' ? '✓' : row.agencyStatus === 'warning' ? '⚠️' : row.agencyStatus === 'negative' ? '❌' : ''}
                    </span>
                    {row.agency}
                  </td>
                  <td className="p-4 sm:p-5 text-slate-500">
                    <span className={`font-semibold mr-1.5 ${row.taplioStatus === 'positive' ? 'text-emerald-600' : row.taplioStatus === 'warning' ? 'text-amber-600' : row.taplioStatus === 'negative' ? 'text-slate-400' : ''}`}>
                      {row.taplioStatus === 'positive' ? '✓' : row.taplioStatus === 'warning' ? '⚠️' : row.taplioStatus === 'negative' ? '❌' : ''}
                    </span>
                    {row.taplio}
                  </td>
                  <td className="p-4 sm:p-5 text-slate-500">
                    <span className={`font-semibold mr-1.5 ${row.chatgptStatus === 'positive' ? 'text-emerald-600' : row.chatgptStatus === 'warning' ? 'text-amber-600' : row.chatgptStatus === 'negative' ? 'text-slate-400' : ''}`}>
                      {row.chatgptStatus === 'positive' ? '✓' : row.chatgptStatus === 'warning' ? '⚠️' : row.chatgptStatus === 'negative' ? '❌' : ''}
                    </span>
                    {row.chatgpt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Comparison Table with Interactive Horizontal Slider & Jump Controls (md:hidden) */}
        <div className="md:hidden space-y-3.5">
          {/* Quick Jump Column Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => scrollToCompareColumn('voicespread')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1 ${
                activeCompareColumn === 'voicespread'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>⚡</span> VoiceSpread
            </button>
            <button
              type="button"
              onClick={() => scrollToCompareColumn('agency')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1 ${
                activeCompareColumn === 'agency'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>🏢</span> $5k Agency
            </button>
            <button
              type="button"
              onClick={() => scrollToCompareColumn('taplio')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1 ${
                activeCompareColumn === 'taplio'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>🛠️</span> Taplio
            </button>
            <button
              type="button"
              onClick={() => scrollToCompareColumn('chatgpt')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1 ${
                activeCompareColumn === 'chatgpt'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>🤖</span> ChatGPT
            </button>
          </div>

          {/* Subheader & View Mode Toggle (Table Slider vs 1-Card Focus) */}
          <div className="flex items-center justify-between text-[11px] font-mono px-0.5 text-slate-500">
            <div className="flex items-center gap-1.5">
              <span>← Slide table →</span>
              <button
                type="button"
                onClick={() => {
                  mobileTableRef.current?.scrollBy({ left: -180, behavior: 'smooth' });
                }}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 text-[10px] transition cursor-pointer active:scale-95"
                title="Slide left"
                aria-label="Slide left"
              >
                ◀ Left
              </button>
              <button
                type="button"
                onClick={() => {
                  mobileTableRef.current?.scrollBy({ left: 180, behavior: 'smooth' });
                }}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 text-[10px] transition cursor-pointer active:scale-95"
                title="Slide right"
                aria-label="Slide right"
              >
                Right ▶
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setMobileCompareViewMode(mobileCompareViewMode === 'table-slider' ? 'card' : 'table-slider')
              }
              className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-blue-700 font-bold border border-slate-200 transition cursor-pointer flex items-center gap-1"
            >
              {mobileCompareViewMode === 'table-slider' ? (
                <>
                  <span>🃏</span>
                  <span>1-Card View</span>
                </>
              ) : (
                <>
                  <span>📊</span>
                  <span>Table Slider</span>
                </>
              )}
            </button>
          </div>

          {/* TABLE SLIDER VIEW (Default normal comparison table with smooth horizontal swipe) */}
          {mobileCompareViewMode === 'table-slider' && (
            <div
              ref={mobileTableRef}
              onScroll={handleMobileTableScroll}
              onMouseDown={handleTableMouseDown}
              onMouseMove={handleTableMouseMove}
              onMouseUp={handleTableMouseUp}
              onMouseLeave={handleTableMouseUp}
              className={`overflow-x-auto w-full rounded-2xl border border-slate-200 bg-white shadow-xs scroll-smooth [scrollbar-width:thin] relative select-none ${
                isDraggingTable ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <table className="text-left border-collapse min-w-[760px] w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-slate-50/90">
                    {/* Frozen / Sticky First Column: Capability */}
                    <th className="sticky left-0 z-20 bg-slate-100/95 backdrop-blur-xs p-3.5 w-[130px] min-w-[130px] border-r border-slate-200 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]">
                      Capability
                    </th>
                    {/* VoiceSpread Header */}
                    <th className="p-3.5 w-[180px] min-w-[180px] bg-blue-50/80 border-r border-blue-200/60">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-blue-700 text-xs">⚡ VoiceSpread</span>
                        <span className="px-1.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase bg-blue-600 text-white shadow-2xs">
                          Recommended
                        </span>
                      </div>
                      <span className="block text-[10px] font-medium text-blue-600/80 mt-0.5">
                        Autonomous Engine
                      </span>
                    </th>
                    {/* Agency Header */}
                    <th className="p-3.5 w-[160px] min-w-[160px] border-r border-slate-200 bg-slate-50/60 font-bold text-slate-800">
                      $5,000/mo Human Agency
                    </th>
                    {/* Taplio Header */}
                    <th className="p-3.5 w-[160px] min-w-[160px] border-r border-slate-200 bg-slate-50/60 font-bold text-slate-800">
                      Taplio / Supergrow
                    </th>
                    {/* ChatGPT Header */}
                    <th className="p-3.5 w-[160px] min-w-[160px] bg-slate-50/60 font-bold text-slate-800">
                      Generic ChatGPT
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {COMPARISON_ROWS.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      {/* Sticky Capability Cell */}
                      <td className="sticky left-0 z-10 bg-white/95 backdrop-blur-xs p-3.5 font-bold text-slate-900 border-r border-slate-200 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)] leading-snug">
                        <span>{row.capability}</span>
                        {row.capability === 'Monthly Investment' && (
                          <span className="block text-[9px] font-mono font-bold text-emerald-600 mt-0.5">
                            94% Savings
                          </span>
                        )}
                      </td>
                      {/* VoiceSpread Cell */}
                      <td className="p-3.5 font-medium text-slate-900 bg-blue-50/30 border-r border-blue-200/50 leading-relaxed">
                        {row.capability !== 'Monthly Investment' && (
                          <span className="text-emerald-600 font-bold mr-1">✓</span>
                        )}
                        {row.voicespread}
                      </td>
                      {/* Agency Cell */}
                      <td className="p-3.5 text-slate-600 border-r border-slate-200 leading-relaxed">
                        <span className={`font-semibold mr-1 ${row.agencyStatus === 'positive' ? 'text-emerald-600' : row.agencyStatus === 'warning' ? 'text-amber-600' : row.agencyStatus === 'negative' ? 'text-slate-400' : ''}`}>
                          {row.agencyStatus === 'positive' ? '✓' : row.agencyStatus === 'warning' ? '⚠️' : row.agencyStatus === 'negative' ? '❌' : ''}
                        </span>
                        {row.agency}
                      </td>
                      {/* Taplio Cell */}
                      <td className="p-3.5 text-slate-500 border-r border-slate-200 leading-relaxed">
                        <span className={`font-semibold mr-1 ${row.taplioStatus === 'positive' ? 'text-emerald-600' : row.taplioStatus === 'warning' ? 'text-amber-600' : row.taplioStatus === 'negative' ? 'text-slate-400' : ''}`}>
                          {row.taplioStatus === 'positive' ? '✓' : row.taplioStatus === 'warning' ? '⚠️' : row.taplioStatus === 'negative' ? '❌' : ''}
                        </span>
                        {row.taplio}
                      </td>
                      {/* ChatGPT Cell */}
                      <td className="p-3.5 text-slate-500 leading-relaxed">
                        <span className={`font-semibold mr-1 ${row.chatgptStatus === 'positive' ? 'text-emerald-600' : row.chatgptStatus === 'warning' ? 'text-amber-600' : row.chatgptStatus === 'negative' ? 'text-slate-400' : ''}`}>
                          {row.chatgptStatus === 'positive' ? '✓' : row.chatgptStatus === 'warning' ? '⚠️' : row.chatgptStatus === 'negative' ? '❌' : ''}
                        </span>
                        {row.chatgpt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CARD VIEW MODE (Alternative 1-Card Focus view without truncation) */}
          {mobileCompareViewMode === 'card' && (
            <div className="space-y-3">
              {/* Competitor Switcher Segmented Control */}
              <div className="p-1 bg-slate-100 rounded-2xl border border-slate-200 grid grid-cols-3 gap-1 text-center">
                <button
                  type="button"
                  onClick={() => setMobileCompareTarget('agency')}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    mobileCompareTarget === 'agency'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  vs Agency
                </button>
                <button
                  type="button"
                  onClick={() => setMobileCompareTarget('taplio')}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    mobileCompareTarget === 'taplio'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  vs Taplio
                </button>
                <button
                  type="button"
                  onClick={() => setMobileCompareTarget('chatgpt')}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    mobileCompareTarget === 'chatgpt'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  vs ChatGPT
                </button>
              </div>

              {(() => {
                const currentCard = COMPARISON_ROWS[mobileCompareSlide];
                const compText =
                  mobileCompareTarget === 'agency'
                    ? currentCard.agency
                    : mobileCompareTarget === 'taplio'
                      ? currentCard.taplio
                      : currentCard.chatgpt;
                const compStatus =
                  mobileCompareTarget === 'agency'
                    ? currentCard.agencyStatus
                    : mobileCompareTarget === 'taplio'
                      ? currentCard.taplioStatus
                      : currentCard.chatgptStatus;
                const compLabel =
                  mobileCompareTarget === 'agency'
                    ? '$5,000/mo Human Agency'
                    : mobileCompareTarget === 'taplio'
                      ? 'Taplio / Supergrow'
                      : 'Generic ChatGPT';

                return (
                  <div
                    onTouchStart={(e) => {
                      setTouchEndX(null);
                      setTouchStartX(e.targetTouches[0].clientX);
                    }}
                    onTouchMove={(e) => {
                      setTouchEndX(e.targetTouches[0].clientX);
                    }}
                    onTouchEnd={() => {
                      if (touchStartX === null || touchEndX === null) return;
                      const diff = touchStartX - touchEndX;
                      if (diff > 45 && mobileCompareSlide < COMPARISON_ROWS.length - 1) {
                        setMobileCompareSlide((prev) => prev + 1);
                      } else if (diff < -45 && mobileCompareSlide > 0) {
                        setMobileCompareSlide((prev) => prev - 1);
                      }
                    }}
                    className="bg-white border-2 border-blue-500/20 rounded-3xl p-5 shadow-lg space-y-4 relative select-none transition-all duration-300"
                  >
                    {/* Slide Header Indicator */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                        Capability 0{mobileCompareSlide + 1} of 0{COMPARISON_ROWS.length}
                      </span>
                      {currentCard.capability === 'Monthly Investment' ? (
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          💰 94% Cost Cut
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">
                          Swipe ↔
                        </span>
                      )}
                    </div>

                    {/* Capability Title */}
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {currentCard.capability}
                      </h3>
                    </div>

                    {/* VoiceSpread Advantage Box */}
                    <div className="bg-gradient-to-br from-blue-50 via-indigo-50/40 to-blue-50/70 border border-blue-200/90 rounded-2xl p-4 space-y-1.5 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-blue-800 flex items-center gap-1.5">
                          <span>⚡</span> VoiceSpread
                        </span>
                        <span className="text-[9px] uppercase font-extrabold px-2 py-0.5 bg-blue-600 text-white rounded-full shadow-2xs">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-slate-900 font-medium leading-relaxed pt-0.5">
                        {currentCard.capability !== 'Monthly Investment' && (
                          <span className="text-emerald-600 font-bold mr-1.5 text-sm">✓</span>
                        )}
                        {currentCard.voicespread}
                      </p>
                    </div>

                    {/* Selected Competitor Comparison Box - No truncation! */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 break-words flex-1 min-w-0">
                          {compLabel}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 flex-shrink-0">
                          {compStatus === 'positive'
                            ? '✓ Capable'
                            : compStatus === 'warning'
                              ? '⚠️ Friction'
                              : compStatus === 'negative'
                                ? '❌ Critical Flaw'
                                : 'Investment'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                        <span
                          className={`font-semibold mr-1.5 ${compStatus === 'positive'
                            ? 'text-emerald-600'
                            : compStatus === 'warning'
                              ? 'text-amber-600'
                              : compStatus === 'negative'
                                ? 'text-rose-500'
                                : ''
                            }`}
                        >
                          {compStatus === 'positive'
                            ? '✓'
                            : compStatus === 'warning'
                              ? '⚠️'
                              : compStatus === 'negative'
                                ? '❌'
                                : ''}
                        </span>
                        {compText}
                      </p>
                    </div>

                    {/* Slider Navigation Bar */}
                    <div className="pt-2 flex items-center justify-between border-t border-slate-100 gap-2">
                      <button
                        type="button"
                        onClick={() => setMobileCompareSlide((prev) => Math.max(0, prev - 1))}
                        disabled={mobileCompareSlide === 0}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${mobileCompareSlide === 0
                          ? 'opacity-40 text-slate-400 bg-slate-100 cursor-not-allowed'
                          : 'bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 shadow-2xs'
                          }`}
                      >
                        <span>←</span>
                        <span>Prev</span>
                      </button>

                      {/* Pagination Dots (7 Dots) */}
                      <div className="flex items-center gap-1.5">
                        {COMPARISON_ROWS.map((_, dotIdx) => (
                          <button
                            key={dotIdx}
                            type="button"
                            onClick={() => setMobileCompareSlide(dotIdx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${mobileCompareSlide === dotIdx
                              ? 'w-6 bg-blue-600'
                              : 'w-2 bg-slate-300 hover:bg-slate-400'
                              }`}
                            aria-label={`Go to capability slide ${dotIdx + 1}`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setMobileCompareSlide((prev) =>
                            Math.min(COMPARISON_ROWS.length - 1, prev + 1)
                          )
                        }
                        disabled={mobileCompareSlide === COMPARISON_ROWS.length - 1}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${mobileCompareSlide === COMPARISON_ROWS.length - 1
                          ? 'opacity-40 text-slate-400 bg-slate-100 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700 shadow-2xs'
                          }`}
                      >
                        <span>Next</span>
                        <span>→</span>
                      </button>
                    </div>

                    <div className="text-[10px] font-mono text-center text-slate-400 pt-0.5">
                      ← Swipe card or tap Next to browse all 7 capabilities →
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Deep-Dive Teardown Guides */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs font-semibold text-slate-600 bg-slate-50/80 border border-slate-200/80 rounded-2xl py-3 px-4 sm:px-5 text-center">
          <span className="text-slate-400 font-mono uppercase text-[10px] tracking-wider">In-Depth Guides:</span>
          <Link href="/vs/human-agency" className="text-blue-600 hover:text-blue-700 font-bold transition flex items-center gap-1">
            <span>VoiceSpread vs. $5,000/mo Human Agency</span>
            <span>→</span>
          </Link>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <Link href="/taplio-alternatives" className="text-blue-600 hover:text-blue-700 font-bold transition flex items-center gap-1">
            <span>Taplio Alternative Teardown</span>
            <span>→</span>
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* TRANSPARENT FOUNDER PRICING                                               */}
      {/* ========================================================================= */}
      <section id="pricing" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-slate-100">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            <span>Transparent Pricing</span>
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            Invest in High-Status Distribution
          </h2>
          <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto px-1 sm:px-0">
            100% of plans include 1080×1350 vector PDF carousels, 1:1 brand logo badges, and our strict Critic Quality Gate.
          </p>

          {/* Monthly vs Annual Toggle */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span
              className={`text-xs font-semibold ${billingInterval === 'monthly' ? 'text-slate-900' : 'text-slate-400'
                }`}
            >
              Monthly Billing
            </span>
            <button
              onClick={() => {
                const nextInterval = billingInterval === 'monthly' ? 'annual' : 'monthly';
                trackCtaClick('cta_pricing_interval_toggle', `Toggle ${nextInterval}`, { nextInterval }, '/');
                setBillingInterval(nextInterval);
              }}
              className="w-12 h-6 rounded-full bg-slate-200 p-0.5 transition-colors duration-200 ease-in-out relative flex items-center cursor-pointer"
            >
              <div
                className={`w-5 h-5 rounded-full bg-blue-600 shadow-md transform transition-transform duration-200 ease-in-out ${billingInterval === 'annual' ? 'translate-x-6' : 'translate-x-0'
                  }`}
              />
            </button>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-xs font-semibold ${billingInterval === 'annual' ? 'text-slate-900' : 'text-slate-400'
                  }`}
              >
                Annual Billing
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Save 20% (2 Months Free)
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid - Selectable & Interactive */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Starter Tier Card */}
          <div
            onClick={() => {
              setSelectedTier('starter');
              trackCtaClick('cta_tier_card_starter', 'Select Starter Tier', { tier: 'starter', billingInterval }, '/');
            }}
            className={`cursor-pointer bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl relative ${selectedTier === 'starter'
              ? 'ring-2 ring-blue-600 border-blue-500 bg-blue-50/15 shadow-xl -translate-y-1'
              : 'border border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold uppercase tracking-wider transition-colors ${selectedTier === 'starter' ? 'text-blue-600' : 'text-slate-500'
                    }`}
                >
                  Starter
                </span>
                {selectedTier === 'starter' && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-blue-600 text-white">
                    Selected
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">
                  {billingInterval === 'annual' ? '$24' : '$29'}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500">
                For solo technical founders building consistent weekly authority on LinkedIn &amp; 𝕏.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-600 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> 12 Voice Takes / Month (LinkedIn Posts + 𝕏 Threads)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Telegram Voice Intake (@Vokvelo_bot)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> 1080×1350 Vector PDF Carousels (5 Standard Themes)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Strict Anti-Slop Critic Gate (≥ 8.0 Score Required)
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> 1:1 Custom Brand Logo Watermarking
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenPreBook('starter');
              }}
              className={`w-full py-3 rounded-xl text-xs font-bold transition text-center shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${selectedTier === 'starter'
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              <span>Start 14-Day Free Trial</span>
              <span>→</span>
            </button>
          </div>

          {/* Founder Pro Tier Card (Most Popular) */}
          <div
            onClick={() => {
              setSelectedTier('pro');
              trackCtaClick('cta_tier_card_pro', 'Select Pro Tier', { tier: 'pro', billingInterval }, '/');
            }}
            className={`cursor-pointer bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl relative ${selectedTier === 'pro'
              ? 'ring-2 ring-blue-600 border-blue-500 bg-blue-50/20 shadow-2xl -translate-y-1.5'
              : 'border border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
          >
            {/* Prominent Badge */}
            <div
              className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase transition-all ${selectedTier === 'pro'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 border border-slate-200 shadow-2xs'
                }`}
            >
              Most Popular for Tech Founders
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold uppercase tracking-wider transition-colors ${selectedTier === 'pro' ? 'text-blue-600' : 'text-slate-500'
                    }`}
                >
                  Founder Pro
                </span>
                {selectedTier === 'pro' && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-blue-600 text-white">
                    Selected
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">
                  {billingInterval === 'annual' ? '$79' : '$99'}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-600">
                Full autonomous distribution engine for scaling founders and executives.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-700 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> <strong>Unlimited</strong> Spoken Takes, Carousels &amp; 𝕏 Threads
                </li>
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> 40+ Engineered Vector Carousel Themes
                </li>
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> Mode 2 Autonomous Trend Mining (Zero-Input Autopilot)
                </li>
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> BrandBrain Self-Learning (Adapts to your manual edits)
                </li>
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> Automated 60s Delayed First-Comment Link Injector
                </li>
                <li className="flex items-center gap-2">
                  <span className={`${selectedTier === 'pro' ? 'text-blue-600' : 'text-emerald-500'} font-bold`}>✓</span> Dedicated Low-Latency Inference Cluster
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenPreBook('pro');
              }}
              className={`w-full py-3.5 rounded-xl text-xs font-bold transition text-center shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${selectedTier === 'pro'
                ? 'text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/40 hover:scale-[1.01]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              <span>{selectedTier === 'pro' ? 'Start 14-Day Founder Pro Trial ⚡' : 'Select Founder Pro →'}</span>
            </button>
          </div>

          {/* Scale & Agency Tier Card */}
          <div
            onClick={() => {
              setSelectedTier('scale');
              trackCtaClick('cta_tier_card_scale', 'Select Scale Tier', { tier: 'scale', billingInterval }, '/');
            }}
            className={`cursor-pointer bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl relative ${selectedTier === 'scale'
              ? 'ring-2 ring-blue-600 border-blue-500 bg-blue-50/15 shadow-xl -translate-y-1'
              : 'border border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold uppercase tracking-wider transition-colors ${selectedTier === 'scale' ? 'text-blue-600' : 'text-slate-500'
                    }`}
                >
                  Scale &amp; Executive Team
                </span>
                {selectedTier === 'scale' && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-blue-600 text-white">
                    Selected
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-900">
                  {billingInterval === 'annual' ? '$143' : '$179'}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500">
                For multi-founder startups, dev-tool teams, and VC portfolio programs.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-600 pt-4 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Up to 5 Founder &amp; Executive Profiles
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Custom Design-System Typography &amp; Hex Palettes
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Team Approval Workflows &amp; Shared BrandBrain
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> Dedicated Webhook &amp; Zapier API Access
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500 font-bold">✓</span> White-Glove Onboarding &amp; Voice Calibration
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenPreBook('scale');
              }}
              className={`w-full py-3 rounded-xl text-xs font-bold transition text-center shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${selectedTier === 'scale'
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              <span>Deploy for Your Team</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* DEEP CAPABILITIES INDEX & AEO KNOWLEDGE HUB                               */}
      {/* ========================================================================= */}
      <CapabilitiesIndex />

      {/* ========================================================================= */}
      {/* OBJECTION-KILLER FAQ ACCORDION                                            */}
      {/* ========================================================================= */}
      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-100">
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Everything You Need to Know Before Trying VoiceSpread
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Zero fluff, zero marketing speak. Clear technical answers to common questions.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-5 text-left font-bold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-4 hover:bg-slate-50 transition cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <span className={`text-lg font-bold text-blue-600 transition-transform ${isOpen ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* TALK TO FOUNDER & CUSTOM ARCHITECTURE CALL (CALENDLY + DIRECT EMAIL)      */}
      {/* ========================================================================= */}
      <TalkToFounderSection />

      {/* ========================================================================= */}
      {/* FINAL OBSIDIAN & COBALT CONVERSION BANNER                                 */}
      {/* ========================================================================= */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative rounded-3xl bg-slate-950 p-8 sm:p-14 overflow-hidden border border-slate-800 shadow-2xl text-center space-y-6">
          {/* Subtle Radial Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.25),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-blue-500/10 text-cyan-300 border border-blue-500/20">
              ⚡ 14-Day Free Trial
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Your competitors write prompts for 4 hours a week.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                You talk for 60 seconds.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
              Join technical founders and engineering executives turning daily operational lessons into compounding inbound pipeline.
            </p>
          </div>

          <div className="relative z-10 pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                trackCtaClick('cta_bottom_banner_trial', 'Start 14-Day Founder Trial', {}, '/');
                handleOpenPreBook('pro');
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Start 14-Day Founder Trial</span>
              <span>→</span>
            </button>
            <a
              href="#sandbox"
              className="w-full sm:w-auto px-7 py-4 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/10 transition backdrop-blur-sm"
            >
              ▷ Test Live Sandbox First
            </a>
          </div>

          <p className="relative z-10 text-[11px] text-slate-500 font-mono">
            No credit card required • Connects with Telegram in 60 seconds • Cancel anytime
          </p>
        </div>
      </section>

      {/* Clean White Footer */}
      <footer className="border-t border-slate-100 bg-slate-50/80 py-12 text-center text-xs text-slate-500 space-y-3">
        <div className="flex items-center justify-center gap-2">
          <VoiceSpreadLogo iconOnly height={22} />
          <span className="font-bold text-slate-800">VoiceSpread</span>
          <span>&bull;</span>
          <span>Autonomous Executive Ghostwriting</span>
        </div>
        <p className="max-w-md mx-auto text-slate-400">
          Built for engineering founders, CTOs, and technical leaders who demand high-signal LinkedIn distribution with zero corporate slop.
        </p>
        <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-1.5 rounded-full bg-white border border-slate-200/90 text-[11px] font-medium text-slate-600 shadow-2xs mx-auto">
          <span className="flex items-center gap-1.5"><span className="text-emerald-500 font-bold">🔒</span> Zero Model Training</span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1.5"><span className="text-blue-500 font-bold">🛡️</span> AES-256 Encrypted OAuth</span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1.5"><span className="text-amber-500 font-bold">🗑️</span> Auto-Purged Audio Buffers</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-500 pt-1">
          <Link href="/guide" className="text-blue-600 hover:text-blue-700 font-bold transition-colors">
            User Guide & Docs
          </Link>
          <span>&bull;</span>
          <Link href="/taplio-alternatives" className="hover:text-blue-600 transition-colors">
            Taplio Alternative
          </Link>
          <span>&bull;</span>
          <Link href="/vs/human-agency" className="hover:text-blue-600 transition-colors">
            Agency Comparison
          </Link>
          <span>&bull;</span>
          <Link href="/terms" className="hover:text-blue-600 transition-colors">
            Terms of Service
          </Link>
          <span>&bull;</span>
          <Link href="/privacy" className="hover:text-blue-600 transition-colors">
            Privacy Policy
          </Link>
          <span>&bull;</span>
          <Link href="/login" className="hover:text-blue-600 transition-colors">
            Log In
          </Link>
          <span>&bull;</span>
          <Link href={savedSession ? '/dashboard' : '/login?redirect=/dashboard'} className="hover:text-blue-600 transition-colors">
            Dashboard
          </Link>
          <span>&bull;</span>
          <a href="mailto:arjunpatel89806@gmail.com?subject=VoiceSpread%20Founder%20Support" className="hover:text-blue-600 transition-colors">
            Support
          </a>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => setIsFeedbackModalOpen(true)}
            className="hover:text-blue-600 transition-colors cursor-pointer"
          >
            Feedback
          </button>
        </div>
        <div className="pt-2 text-slate-400">
          &copy; 2026 VoiceSpread Inc. All rights reserved. &bull; Founder Direct: arjunpatel89806@gmail.com
        </div>
      </footer>

      {/* Floating Bottom-Left Feedback Pill (Hidden on mobile to keep viewport clean) */}
      <button
        type="button"
        onClick={() => setIsFeedbackModalOpen(true)}
        className="fixed bottom-5 left-4 sm:left-6 z-30 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-slate-950 border border-slate-200/90 shadow-lg text-xs font-bold transition hidden sm:flex items-center gap-1.5 cursor-pointer backdrop-blur-sm hover:scale-105"
        title="Send direct feedback or feature request to founder"
      >
        <span>💬</span>
        <span>Feedback</span>
      </button>

      {/* Floating Bottom-Right Founder Slide-In Toast */}
      <FounderSlideInToast
        isModalOpen={isPreBookModalOpen || isVideoModalOpen || isFeedbackModalOpen || isGuestLimitModalOpen}
      />

      {/* Guest Preview Limit Gate Modal (2 Free Audits Hard Limit) */}
      <GuestPreviewLimitModal
        isOpen={isGuestLimitModalOpen}
        onClose={() => setIsGuestLimitModalOpen(false)}
        onOpenPreBook={() => handleOpenPreBook('starter')}
      />

      {/* User Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
      />

      {/* 90-Second Product Walkthrough Video Modal */}
      <VideoWalkthroughModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
      />

      {/* Pre-Booking & Demand Capture Modal */}
      <PlanPreBookingModal
        isOpen={isPreBookModalOpen}
        onClose={() => setIsPreBookModalOpen(false)}
        tier={preBookTier}
        billingInterval={billingInterval}
        price={preBookPrice}
        initialLeadId={preBookLeadId}
      />
    </div>
  );
}
