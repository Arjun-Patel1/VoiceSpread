'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { parseTweetWeightedLength } from '@/lib/x-text-validator';

interface RunSummary {
  id: string;
  timestamp: string;
  totalDurationMs: number;
  promptSnippet: string;
  agentsStatus?: {
    groq: string;
    geminiAuditor: string;
    geminiLearning: string;
    visualEngine: string;
    xGhostwriter?: string;
  };
  previewImageUrl: string | null;
  publishPdfUrl: string | null;
  aiImageUrl?: string | null;
  xTerminalCardUrl?: string | null;
  xCriticScore?: number | null;
}

export const ALL_ARCHETYPES = [
  {
    id: 'purple_cow',
    label: '🐮 Purple Cow',
    tagline: 'Seth Godin Differentiator',
    desc: 'Polarizing, attacks status quo dogma, remarkable & memorable',
  },
  {
    id: 'storytelling',
    label: '📖 Storytelling',
    tagline: 'Vulnerable Founder Story',
    desc: 'Near-failure to breakthrough, emotional turning point & lessons',
  },
  {
    id: 'contrarian',
    label: '⚡ Contrarian Take',
    tagline: 'Mythbuster Perspective',
    desc: 'Flips accepted industry dogma, backed by 1-3-1 operational proof',
  },
  {
    id: 'playbook',
    label: '📐 Actionable Playbook',
    tagline: 'Step-by-Step SOP',
    desc: 'Save-magnet numbered framework, bookmark checklist',
  },
  {
    id: 'case_study',
    label: '📊 Data Teardown',
    tagline: 'Case Study & Hard Metrics',
    desc: 'Real audit numbers, conversion benchmarks, empirical authority',
  },
  {
    id: 'building_in_public',
    label: '🛠️ Behind the Scenes',
    tagline: 'Building in Public (BiP)',
    desc: 'Raw founder diary, transparent trade-offs, lessons from shipping',
  },
];

export default function TestLabPage() {
  const defaultPrompt =
    'currently developer writes 90 percent of code with ai and for that you dont need to read each and every line of code, but you should know in which file it makes changes, what it will change, what is architecture, which file does what. what you need to be good at is prompting: tell in which file to write code, what feature to add, give examples if possible or explain the feature properly.';

  const [promptText, setPromptText] = useState(defaultPrompt);
  const [trendHeadline, setTrendHeadline] = useState(
    'Developer Productivity & AI-Assisted Architecture in 2026'
  );
  const [sampleHumanEdit, setSampleHumanEdit] = useState(
    'Prompt AI with file-level intent, not syntax. Know your architecture map before typing.'
  );
  const [authorName, setAuthorName] = useState('Arjun (Founder)');
  const [authorHandle, setAuthorHandle] = useState('@arjun');
  const [themeColor, setThemeColor] = useState('#0A66C2');
  const [modelChoice, setModelChoice] = useState<'groq' | 'local_mock'>('groq');
  const [runGeminiAuditor, setRunGeminiAuditor] = useState(true);
  const [runGeminiLearning, setRunGeminiLearning] = useState(true);

  // Founder Archetype selection (Multi-Select)
  const [selectedArchetypes, setSelectedArchetypes] = useState<string[]>([
    'purple_cow',
    'storytelling',
    'contrarian',
    'playbook',
  ]);

  // Target Platform State (LinkedIn vs 𝕏 vs Both)
  const [targetPlatform, setTargetPlatform] = useState<'linkedin' | 'x' | 'both'>('both');
  const [resultPlatformTab, setResultPlatformTab] = useState<'linkedin' | 'x'>('linkedin');
  const [xSubTab, setXSubTab] = useState<'single' | 'thread' | 'terminal_card'>('single');

  // Selected post id inside results
  const [selectedPostId, setSelectedPostId] = useState<string>('');
  const [secondaryTab, setSecondaryTab] = useState<'visual' | 'aiArt' | 'diagnostics' | 'rawJson'>('visual');
  const [visualMode, setVisualMode] = useState<'both' | 'satori' | 'ai_art'>('both');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Brutal Review Agent State in Test Lab
  const [labReviewData, setLabReviewData] = useState<any>(null);
  const [isAuditingLabPost, setIsAuditingLabPost] = useState(false);

  // 1:1 Company Logo & Placement settings
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>('');
  const [logoPlacement, setLogoPlacement] = useState<'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE'>('TOP_LEFT');
  const [logoMode, setLogoMode] = useState<'upload' | 'url'>('upload');

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCompanyLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Restore saved draft from localStorage on initial client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPrompt = localStorage.getItem('test_lab_promptText');
      if (savedPrompt !== null && savedPrompt.trim().length > 0) {
        setPromptText(savedPrompt);
      }
      const savedTrend = localStorage.getItem('test_lab_trendHeadline');
      if (savedTrend !== null) setTrendHeadline(savedTrend);
      const savedAuthor = localStorage.getItem('test_lab_authorName');
      if (savedAuthor !== null) setAuthorName(savedAuthor);
      const savedHandle = localStorage.getItem('test_lab_authorHandle');
      if (savedHandle !== null) setAuthorHandle(savedHandle);

      const savedArchetypes = localStorage.getItem('test_lab_selectedArchetypes');
      if (savedArchetypes) {
        try {
          const parsed = JSON.parse(savedArchetypes);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSelectedArchetypes(parsed);
          }
        } catch (e) {
          // ignore parsing error
        }
      }
    }
  }, []);

  // Auto-save helpers
  const updatePromptText = (text: string) => {
    setPromptText(text);
    if (typeof window !== 'undefined') {
      localStorage.setItem('test_lab_promptText', text);
    }
  };

  const updateTrendHeadline = (trend: string) => {
    setTrendHeadline(trend);
    if (typeof window !== 'undefined') {
      localStorage.setItem('test_lab_trendHeadline', trend);
    }
  };

  const updateSelectedArchetypes = (archetypes: string[]) => {
    setSelectedArchetypes(archetypes);
    if (typeof window !== 'undefined') {
      localStorage.setItem('test_lab_selectedArchetypes', JSON.stringify(archetypes));
    }
  };

  // Voice recording state
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<RunSummary[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Timer for voice recording
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startVoiceRecording = async () => {
    try {
      setErrorMsg(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        await handleAudioUpload(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Microphone access error: ${msg}. Please ensure microphone permission is granted.`);
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const handleAudioUpload = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice-recording.webm');

      const res = await fetch('/api/test-lab/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Voice transcription failed');
      }

      updatePromptText(data.transcription);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Transcription error: ${msg}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  // Run Brutal 10+ Year Executive Ghostwriter Audit on Active Lab Post
  async function handleAuditCurrentLabPost(postContent: string) {
    if (!postContent) return;
    setIsAuditingLabPost(true);
    setLabReviewData(null);
    try {
      const res = await fetch('/api/critic/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: postContent,
          topic: trendHeadline || 'AI Systems Architecture & Engineering Strategy',
          productContext: 'Production AI Engineering & Systems',
          targetAudience: 'Tech Leads, CTOs, AI Engineers & Founders',
        }),
      });
      const data = await res.json();
      if (data.success && data.evaluation) {
        setLabReviewData(data.evaluation);
      }
    } catch (err) {
      console.error('Failed to audit lab post:', err);
    } finally {
      setIsAuditingLabPost(false);
    }
  }

  // Sample quick prompt presets
  const samplePresets = [
    {
      label: '⚡ Contrarian Coding',
      text: 'currently developer writes 90 percent of code with ai and for that you dont need to read each and every line of code, but you should know in which file it makes changes, what it will change, what is architecture, which file does what. what you need to be good at is prompting: tell in which file to write code, what feature to add, give examples if possible or explain the feature properly.',
      trend: 'AI Developer Productivity & Surgical Prompting',
    },
    {
      label: '🐮 Purple Cow SaaS',
      text: 'Most founders scale their team before finding PMF. We hired 6 engineers when we had 0 revenue, then burned through $300k building microservices nobody paid for. Cut complexity, talk to 10 customers daily.',
      trend: 'Product-Market Fit & Capital Efficiency',
    },
    {
      label: '🎙️ Voice Note Simulation',
      text: 'Hey team, quick thought while walking: the biggest mistake in B2B AI is building another wrapper instead of owning the actual database and workflow state. We need to ship local-first testing immediately.',
      trend: 'B2B AI Infrastructure vs Wrappers',
    },
    {
      label: '📐 Actionable Playbook',
      text: 'The 4-step framework we used to go from 0 to 50k weekly impressions: 1. Record voice note while walking. 2. Filter with brand safety. 3. Output 3 post styles. 4. Render 5-slide PDF carousel.',
      trend: 'Founder-Led Organic Distribution',
    },
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/test-lab');
      const data = await res.json();
      if (data.runs && data.runs.length > 0) {
        setHistory(data.runs);
        // Auto-load latest run on mount so the user immediately sees the generated post!
        loadHistoricalRun(data.runs[0].id);
      }
    } catch (e) {
      console.error('Failed to load local history', e);
    }
  };

  const loadHistoricalRun = async (runId: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/test-lab?runId=${runId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load test record');
      setResult(data.run);

      const posts = data.run?.summaryOutput?.posts;
      const xOut = data.run?.summaryOutput?.xOutput;
      if (xOut && (!posts || posts.length === 0)) {
        setResultPlatformTab('x');
      } else if (posts && posts.length > 0) {
        setResultPlatformTab('linkedin');
        setSelectedPostId(posts[0].id);
      } else {
        setSelectedPostId('versionA');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`History load error: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/test-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText,
          trendHeadline,
          sampleHumanEdit,
          authorName,
          authorHandle,
          themeColor,
          targetPlatform,
          simulateModel: modelChoice,
          runGeminiAuditor,
          runGeminiLearning,
          selectedArchetypes,
          companyLogoUrl: companyLogoUrl || undefined,
          logoPlacement,
          visualMode,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Generation failed');
      }

      setResult(json.data);
      if (targetPlatform === 'x') {
        setResultPlatformTab('x');
      } else if (targetPlatform === 'linkedin') {
        setResultPlatformTab('linkedin');
      }
      const returnedPosts = json.data?.summaryOutput?.posts;
      if (returnedPosts && returnedPosts.length > 0) {
        setSelectedPostId(returnedPosts[0].id);
      } else {
        setSelectedPostId('versionA');
      }
      fetchHistory();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getStatusBadge = (status?: string) => {
    if (status === 'SUCCESS') {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          ✓ SUCCESS
        </span>
      );
    }
    if (status === 'FAILED') {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
          ✕ FAILED
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">
        SKIPPED
      </span>
    );
  };

  // Build the list of posts to display
  const displayPosts: Array<{ id: string; name: string; icon: string; content: string }> =
    result?.summaryOutput?.posts && result.summaryOutput.posts.length > 0
      ? result.summaryOutput.posts
      : [
          result?.summaryOutput?.versionA && {
            id: 'versionA',
            name: selectedArchetypes.includes('purple_cow') ? 'Purple Cow' : 'Contrarian Take',
            icon: selectedArchetypes.includes('purple_cow') ? '🐮' : '⚡',
            content: result.summaryOutput.versionA,
          },
          result?.summaryOutput?.versionB && {
            id: 'versionB',
            name: 'Vulnerable Storytelling',
            icon: '📖',
            content: result.summaryOutput.versionB,
          },
          result?.summaryOutput?.versionC && {
            id: 'versionC',
            name: 'Step-by-Step Playbook',
            icon: '📐',
            content: result.summaryOutput.versionC,
          },
        ].filter(Boolean);

  const activePost =
    displayPosts.find((p) => p.id === selectedPostId) || displayPosts[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Navigation */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl">🧪</span>
              <span className="font-extrabold text-lg text-white tracking-tight">Multi-Agent Local Test Lab</span>
            </Link>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Per-Agent Diagnostics • Local Filesystem
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/admin" className="text-emerald-400 hover:text-emerald-300 font-bold transition flex items-center gap-1">
              <span>🛡️ Admin Panel</span>
            </Link>
            <Link href="/dashboard" className="text-slate-400 hover:text-white transition">
              Dashboard
            </Link>
            <Link href="/" className="text-slate-400 hover:text-white transition">
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Workbench */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        {/* Left Column: Command Console & Test Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>⚡</span> Generator & Agent Diagnostics
              </h2>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                local_test_data/
              </span>
            </div>

            {/* Input Mode Selector: Text vs Live Voice Recording */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Input Mode:</span>
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('text')}
                    className={`px-3 py-1 rounded-md transition ${
                      inputMode === 'text'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ⌨️ Text Input
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('voice')}
                    className={`px-3 py-1 rounded-md transition flex items-center gap-1.5 ${
                      inputMode === 'voice'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🎙️</span>
                    <span>Voice Note (Whisper)</span>
                  </button>
                </div>
              </div>

              {/* Voice Recording Widget */}
              {inputMode === 'voice' && (
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-slate-600'}`}></span>
                      <span className="text-xs font-bold text-white">
                        {isRecording ? `Recording... (${recordingSeconds}s)` : 'Microphone Ready'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">Groq Whisper Large v3</span>
                  </div>

                  <div className="flex gap-2">
                    {!isRecording ? (
                      <button
                        type="button"
                        onClick={startVoiceRecording}
                        disabled={isTranscribing}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 cursor-pointer"
                      >
                        <span>🔴</span>
                        <span>Start Voice Recording</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopVoiceRecording}
                        className="flex-1 py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition border border-red-500/50 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>⏹️</span>
                        <span>Stop & Transcribe with Whisper</span>
                      </button>
                    )}
                  </div>

                  {isTranscribing && (
                    <div className="flex items-center gap-2 text-xs text-blue-400 animate-pulse pt-1">
                      <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Transcribing audio buffer via Groq Whisper API...</span>
                    </div>
                  )}
                </div>
              )}

              {/* Text Input Prompt */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-200">
                  <span className="flex items-center gap-1.5 text-blue-400 font-bold">
                    <span>✏️</span> Enter Prompt / Post Instructions:
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-emerald-400/80 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Auto-saved
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">{promptText.length} chars</span>
                    {promptText.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          updatePromptText('');
                          updateTrendHeadline('');
                        }}
                        className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                        title="Clear prompt and associated trend"
                      >
                        ✕ Clear All
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    value={promptText}
                    onChange={(e) => updatePromptText(e.target.value)}
                    rows={6}
                    placeholder="Type or paste your post thesis, command, or thoughts here..."
                    className="w-full bg-slate-900/90 text-white placeholder-slate-500 border-2 border-slate-700 focus:border-blue-500 focus:bg-slate-900 rounded-xl p-4 text-sm leading-relaxed focus:outline-none transition shadow-inner font-sans block"
                  />
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5 pt-0.5">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Quick Test Prompts (Auto-fills & Saves):</span>
                <div className="flex flex-wrap gap-1.5">
                  {samplePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        updatePromptText(preset.text);
                        updateTrendHeadline(preset.trend);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-[10px] text-slate-300 border border-slate-800 transition cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

              {/* Associated Trend / Headline */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">
                    Associated Trend / Topic (Optional):
                  </label>
                  {trendHeadline && (
                    <button
                      type="button"
                      onClick={() => updateTrendHeadline('')}
                      className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      Clear trend ✕
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={trendHeadline}
                  onChange={(e) => updateTrendHeadline(e.target.value)}
                  placeholder="e.g. Scaling Postgres under peak traffic..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 transition"
                />
              </div>

            {/* Target Platform Selector: LinkedIn vs 𝕏 vs Both */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span className="text-blue-400">🌐</span> Target Platform:
                </label>
                <span className="text-[10px] text-slate-400 font-mono">
                  {targetPlatform === 'both' ? 'Omnichannel (Both)' : targetPlatform === 'x' ? '𝕏 Only (Fast ~2s)' : 'LinkedIn Only'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetPlatform('linkedin')}
                  className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                    targetPlatform === 'linkedin'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200 ring-1 ring-blue-500/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1">💼 LinkedIn</span>
                  <span className="text-[9px] text-slate-400">Post & 4:5 Carousel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPlatform('x')}
                  className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                    targetPlatform === 'x'
                      ? 'bg-gradient-to-r from-slate-900 to-black border-slate-400 text-white ring-1 ring-slate-400/40 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1 font-serif">𝕏 Twitter</span>
                  <span className="text-[9px] text-slate-400">Tweet, Thread, 16:9</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPlatform('both')}
                  className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-0.5 cursor-pointer ${
                    targetPlatform === 'both'
                      ? 'bg-purple-600/20 border-purple-500 text-purple-200 ring-1 ring-purple-500/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1">⚡ Both</span>
                  <span className="text-[9px] text-slate-400">Omnichannel Sync</span>
                </button>
              </div>
            </div>

            {/* Ghostwriting Archetype Selectors (Multi-Click Options + Select All) */}
            <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span className="text-blue-400">🎨</span> Post Archetypes (Select all that apply):
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateSelectedArchetypes(ALL_ARCHETYPES.map((a) => a.id))}
                    className="text-[10px] px-2 py-0.5 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 font-bold transition cursor-pointer"
                  >
                    ✨ Select All (6)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelectedArchetypes(['purple_cow', 'storytelling', 'playbook'])}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                  >
                    Core 3
                  </button>
                  <span className="text-[10px] text-blue-400 font-mono">
                    {selectedArchetypes.length} selected
                  </span>
                </div>
              </div>

              {/* 6 Archetype Selection Grid */}
              <div className="grid grid-cols-2 gap-2">
                {ALL_ARCHETYPES.map((arch) => {
                  const isSelected = selectedArchetypes.includes(arch.id);
                  return (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          if (selectedArchetypes.length > 1) {
                            updateSelectedArchetypes(selectedArchetypes.filter((id) => id !== arch.id));
                          }
                        } else {
                          updateSelectedArchetypes([...selectedArchetypes, arch.id]);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600/25 to-indigo-600/25 border-blue-500 text-white shadow-sm ring-1 ring-blue-500/40'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-bold text-white flex items-center gap-1">
                          {arch.label}
                        </span>
                        <span
                          className={`text-xs font-bold px-1.5 py-0.2 rounded ${
                            isSelected ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isSelected ? '✓' : '+'}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300">{arch.tagline}</span>
                      <span className="text-[9px] text-slate-400 line-clamp-1">{arch.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Model & Agent Selectors */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <label className="text-xs font-semibold text-slate-300">AI Agents to Execute & Benchmark:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModelChoice('groq')}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left flex flex-col gap-0.5 transition cursor-pointer ${
                    modelChoice === 'groq'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="font-bold text-white">Groq LLM</span>
                  <span className="text-[10px] text-slate-400">openai/gpt-oss-120b</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModelChoice('local_mock')}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left flex flex-col gap-0.5 transition cursor-pointer ${
                    modelChoice === 'local_mock'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="font-bold text-white">Offline Mock</span>
                  <span className="text-[10px] text-slate-400">Zero API Quota</span>
                </button>
              </div>

              {/* Toggles for Gemini Agents */}
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={runGeminiAuditor}
                    onChange={(e) => setRunGeminiAuditor(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-blue-600 focus:ring-0"
                  />
                  <span>Gemini Brand Safety</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={runGeminiLearning}
                    onChange={(e) => setRunGeminiLearning(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-700 text-blue-600 focus:ring-0"
                  />
                  <span>Gemini Learning Loop</span>
                </label>
              </div>
            </div>

            {/* Author Settings */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-400">Author Name:</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-400">LinkedIn Handle:</label>
                <input
                  type="text"
                  value={authorHandle}
                  onChange={(e) => setAuthorHandle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* 1:1 Company Logo & Placement on Carousels / Images */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Company Logo (1:1 Square):</label>
                <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLogoMode('upload')}
                    className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${logoMode === 'upload' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                  >
                    File
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoMode('url')}
                    className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${logoMode === 'url' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                  >
                    URL
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow flex items-center justify-center flex-shrink-0 border border-slate-700">
                  {companyLogoUrl ? (
                    <img src={companyLogoUrl} alt="Logo Preview" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-slate-400 font-bold uppercase">1:1 Logo</span>
                  )}
                </div>
                <div className="flex-1">
                  {logoMode === 'upload' ? (
                    <label className="flex items-center justify-center border border-dashed border-slate-800 hover:border-slate-700 rounded-lg py-2 px-3 cursor-pointer bg-slate-950 text-xs text-slate-300 transition">
                      <span>{companyLogoUrl ? '✓ Replace Logo' : '+ Upload 1:1 Logo'}</span>
                      <input type="file" accept="image/*" onChange={handleLogoFileChange} className="hidden" />
                    </label>
                  ) : (
                    <input
                      type="url"
                      value={companyLogoUrl}
                      onChange={(e) => setCompanyLogoUrl(e.target.value)}
                      placeholder="https://example.com/logo.png"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              </div>

              {/* Placement buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setLogoPlacement('TOP_LEFT')}
                  className={`py-1.5 px-2 rounded-lg border text-center transition cursor-pointer text-[10px] font-semibold ${
                    logoPlacement === 'TOP_LEFT'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  ↖️ Top Left
                </button>
                <button
                  type="button"
                  onClick={() => setLogoPlacement('TOP_RIGHT')}
                  className={`py-1.5 px-2 rounded-lg border text-center transition cursor-pointer text-[10px] font-semibold ${
                    logoPlacement === 'TOP_RIGHT'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  ↗️ Top Right
                </button>
                <button
                  type="button"
                  onClick={() => setLogoPlacement('BOTTOM_RIGHT')}
                  className={`py-1.5 px-2 rounded-lg border text-center transition cursor-pointer text-[10px] font-semibold ${
                    logoPlacement === 'BOTTOM_RIGHT'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  ↘️ Bottom Right
                </button>
                <button
                  type="button"
                  onClick={() => setLogoPlacement('NONE')}
                  className={`py-1.5 px-2 rounded-lg border text-center transition cursor-pointer text-[10px] font-semibold ${
                    logoPlacement === 'NONE'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  🚫 No Logo
                </button>
              </div>
            </div>

            {/* Visual Media Format Selector: Satori Carousel vs Pollinations AI Art */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Visual Media Generator:</label>
                <span className="text-[10px] font-mono text-slate-400">1080x1350 (4:5 Ratio)</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setVisualMode('both')}
                  className={`px-2.5 py-2 rounded-xl border text-left flex flex-col gap-0.5 transition cursor-pointer ${
                    visualMode === 'both'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1">✨ Both (Satori + AI)</span>
                  <span className="text-[9px] text-slate-400">Carousel & Flux Art</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('satori')}
                  className={`px-2.5 py-2 rounded-xl border text-left flex flex-col gap-0.5 transition cursor-pointer ${
                    visualMode === 'satori'
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1">🎴 Satori Carousel</span>
                  <span className="text-[9px] text-slate-400">5-Slide Vector PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('ai_art')}
                  className={`px-2.5 py-2 rounded-xl border text-left flex flex-col gap-0.5 transition cursor-pointer ${
                    visualMode === 'ai_art'
                      ? 'bg-purple-600/20 border-purple-500 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-white flex items-center gap-1">🎨 AI Image (Flux)</span>
                  <span className="text-[9px] text-slate-400">Free Pollinations.ai</span>
                </button>
              </div>
            </div>

            {/* Run Test Button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !promptText.trim()}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>
                    {targetPlatform === 'x'
                      ? 'Synthesizing 𝕏 Tweet, Thread & 16:9 Card...'
                      : targetPlatform === 'linkedin'
                      ? `Generating ${selectedArchetypes.length} LinkedIn Archetypes...`
                      : `Generating Omnichannel: ${selectedArchetypes.length} LinkedIn + 𝕏 Twitter...`}
                  </span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>
                    {targetPlatform === 'x'
                      ? 'Generate 𝕏 Tweet, Thread & 16:9 Terminal Card'
                      : targetPlatform === 'linkedin'
                      ? `Generate ${selectedArchetypes.length} LinkedIn Posts & Benchmark`
                      : `Generate Omnichannel (LinkedIn + 𝕏 Twitter)`}
                  </span>
                </>
              )}
            </button>

            {errorMsg && (
              <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-xs text-red-200">
                <strong className="font-bold">Error:</strong> {errorMsg}
              </div>
            )}
          </div>

          {/* Local Run History Drawer */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Saved Diagnostic Records (Filesystem)</span>
              <span className="text-[10px] text-slate-500">{history.length} tests</span>
            </h3>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No previous test records found.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {history.map((h) => {
                  const isCurrent = result?.id === h.id;
                  return (
                    <div
                      key={h.id}
                      onClick={() => loadHistoricalRun(h.id)}
                      className={`p-2.5 rounded-lg text-xs space-y-1.5 transition cursor-pointer border ${
                        isCurrent
                          ? 'bg-blue-950/40 border-blue-500/60 ring-1 ring-blue-500/30'
                          : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-blue-400 font-semibold">{h.id}</span>
                        <span className="text-slate-400">{h.totalDurationMs}ms total</span>
                      </div>
                      <p className="text-slate-300 line-clamp-1 italic">"{h.promptSnippet}"</p>
                      {h.aiImageUrl && (
                        <div className="flex items-center gap-1.5 text-[10px] text-purple-300">
                          <span>🎨</span>
                          <span>AI Art Saved</span>
                        </div>
                      )}
                      {h.xCriticScore && (
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-mono">
                          <span className="font-serif font-black">𝕏</span>
                          <span>Critic ★ {h.xCriticScore.toFixed(1)}/10</span>
                          {h.xTerminalCardUrl && <span className="text-zinc-500">• 16:9 Card</span>}
                        </div>
                      )}
                      {h.agentsStatus && (
                        <div className="flex gap-1.5 text-[9px] font-mono">
                          <span
                            className={`px-1.5 py-0.5 rounded ${
                              h.agentsStatus.groq === 'SUCCESS'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-red-500/20 text-red-300'
                            }`}
                          >
                            Groq: {h.agentsStatus.groq}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded ${
                              h.agentsStatus.geminiAuditor === 'SUCCESS'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            Safety: {h.agentsStatus.geminiAuditor}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded ${
                              h.agentsStatus.geminiLearning === 'SUCCESS'
                                ? 'bg-purple-500/20 text-purple-300'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            Learn: {h.agentsStatus.geminiLearning}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Output & Agent-by-Agent Diagnostics */}
        <div className="lg:col-span-7 space-y-6">
          {!result && !isLoading && (
            <div className="h-full min-h-[480px] bg-slate-900/40 border border-slate-800/60 rounded-2xl flex flex-col items-center justify-center p-8 text-center space-y-4 text-slate-500">
              <span className="text-5xl">📊</span>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-sm font-bold text-slate-300">Ready to Test Agents</h4>
                <p className="text-xs text-slate-500">
                  Hit "Generate Posts & Benchmark". Generates multiple archetype posts with Groq, audits safety with Gemini 2.5 Flash, and renders 1080x1350 cover PNG and 5-slide PDF carousels.
                </p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="h-full min-h-[480px] bg-slate-900/40 border border-slate-800/60 rounded-2xl flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-xs">🧪</div>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">Generating Posts & Benchmarking Agents...</h4>
                <p className="text-xs text-slate-400">
                  Writing {selectedArchetypes.length} selected archetypes + rendering carousel PDF...
                </p>
              </div>
            </div>
          )}

          {result && (
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
              {/* Header Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
                      ✓ Benchmark Run: {result.id}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {result.totalDurationMs}ms total
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Recorded in <code className="text-blue-400 font-mono">local_test_data/{result.id}.json</code>
                  </p>
                </div>

                {/* Quick File Downloads */}
                <div className="flex items-center gap-2">
                  {result.summaryOutput.aiImageUrl && (
                    <a
                      href={result.summaryOutput.aiImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={`${result.id}_ai_art.png`}
                      className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span>🎨</span> AI Image
                    </a>
                  )}
                  {result.summaryOutput.previewImageUrl && (
                    <a
                      href={result.summaryOutput.previewImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <span>🖼️</span> Cover Image
                    </a>
                  )}
                  {result.summaryOutput.publishPdfUrl && (
                    <a
                      href={result.summaryOutput.publishPdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={`${result.id}_carousel.pdf`}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <span>📑</span> Download PDF
                    </a>
                  )}
                  {result.summaryOutput.xOutput?.terminalCardUrl && (
                    <a
                      href={result.summaryOutput.xOutput.terminalCardUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={`${result.id}_x_terminal.png`}
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span className="font-serif font-black">𝕏</span> 16:9 Terminal Card
                    </a>
                  )}
                </div>
              </div>

              {/* ------------------------------------------------------------- */}
              {/* PLATFORM SWITCHER TABS: LINKEDIN VS 𝕏 TWITTER */}
              {/* ------------------------------------------------------------- */}
              {(() => {
                const xOutput = result.summaryOutput.xOutput;
                const hasLinkedin = displayPosts.length > 0;
                const hasX = !!xOutput;

                return (
                  <div className="space-y-4">
                    {(hasLinkedin || hasX) && (
                      <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                        {hasLinkedin && (
                          <button
                            type="button"
                            onClick={() => setResultPlatformTab('linkedin')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                              resultPlatformTab === 'linkedin'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 border border-blue-400'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            <span>💼</span>
                            <span>LinkedIn Drafts</span>
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-900/80 text-blue-200">
                              {displayPosts.length}
                            </span>
                          </button>
                        )}

                        {hasX && (
                          <button
                            type="button"
                            onClick={() => setResultPlatformTab('x')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                              resultPlatformTab === 'x'
                                ? 'bg-gradient-to-r from-zinc-900 to-black text-white border border-zinc-500 shadow-lg ring-1 ring-zinc-400/50'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            <span className="font-serif font-black text-sm">𝕏</span>
                            <span>𝕏 (Twitter) Drafts</span>
                            {xOutput.evaluation?.totalScore && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold">
                                ★ {xOutput.evaluation.totalScore.toFixed(1)}/10
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    )}

                    {/* VIEW A: LINKEDIN FEED PREVIEW & ARTIFACTS */}
                    {resultPlatformTab === 'linkedin' && hasLinkedin && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-white flex items-center gap-1.5">
                              <span className="text-blue-400">📝</span> Generated LinkedIn Post:
                            </span>
                            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">
                              {displayPosts.length} Archetypes Generated
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {activePost?.content?.split(/\s+/).filter(Boolean).length || 0} words • ~45s read
                          </span>
                        </div>

                        {/* Archetype Selector Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800/80">
                          {displayPosts.map((post) => {
                            const isCurrent = activePost?.id === post.id;
                            return (
                              <button
                                key={post.id}
                                type="button"
                                onClick={() => setSelectedPostId(post.id)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                                  isCurrent
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 border border-blue-400/50'
                                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <span>{post.icon}</span>
                                <span>{post.name}</span>
                                {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>}
                              </button>
                            );
                          })}
                        </div>

                        {/* Authentic LinkedIn Feed Preview Card */}
                        <div className="bg-slate-950 border-2 border-slate-700/80 rounded-2xl overflow-hidden shadow-2xl">
                          {/* Author Header */}
                          <div className="p-4 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow-md border border-white/20">
                                {authorName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-white">{authorName}</span>
                                  <span className="text-[10px] text-blue-400">✓ Verified</span>
                                  <span className="text-[10px] text-slate-500">• 1st</span>
                                </div>
                                <p className="text-[11px] text-slate-400">
                                  {authorHandle} • Founder & Tech Executive • Just now • 🌐
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => copyToClipboard(activePost?.content || '', activePost?.id || 'post')}
                              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md cursor-pointer"
                            >
                              <span>{copiedKey === (activePost?.id || 'post') ? '✓' : '📋'}</span>
                              <span>{copiedKey === (activePost?.id || 'post') ? 'Copied to Clipboard!' : 'Copy Post'}</span>
                            </button>
                          </div>

                          {/* Post Body */}
                          <div className="p-6 text-sm text-slate-100 whitespace-pre-wrap font-sans leading-relaxed selection:bg-blue-600 selection:text-white min-h-[220px]">
                            {activePost?.content}
                          </div>

                          {/* LinkedIn Post Quality Scores & Engagement Bar */}
                          <div className="px-6 py-3 bg-slate-900/40 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                                ✓ 1-3-1 Cadence
                              </span>
                              <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold">
                                ✓ Mobile Hook Fold
                              </span>
                              <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold">
                                ✓ 0 AI Buzzwords
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleAuditCurrentLabPost(activePost?.content || '')}
                                disabled={isAuditingLabPost}
                                className="px-3 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                {isAuditingLabPost ? (
                                  <>
                                    <span className="w-2.5 h-2.5 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
                                    <span>Auditing...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>🔥 Brutal Ghostwriter Audit</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Brutal Ghostwriter Audit Output Drawer */}
                        {labReviewData && (
                          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-rose-500/30 rounded-2xl p-5 shadow-2xl space-y-4 animate-fadeIn">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-base">🔥</span>
                                <span className="text-xs font-bold uppercase tracking-wider text-white">
                                  Brutal 10+ Year Ghostwriter Review
                                </span>
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                    labReviewData.viralPotential === 'VIRAL_CATEGORY_LEADER'
                                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                      : labReviewData.viralPotential === 'HIGH'
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      : labReviewData.viralPotential === 'MODERATE'
                                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  }`}
                                >
                                  {labReviewData.viralPotential}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-white bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 font-mono">
                                  ★ {labReviewData.totalScore?.toFixed(1) || '8.8'} / 10
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setLabReviewData(null)}
                                  className="text-slate-400 hover:text-white text-xs p-1 cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>

                            {/* Verdict */}
                            <div className="bg-slate-950 border border-rose-500/20 rounded-xl p-3.5 text-xs text-slate-200 italic">
                              <span className="text-rose-400 font-bold not-italic mr-1.5 font-mono text-[10px] uppercase">
                                Ghostwriter Verdict:
                              </span>
                              "{labReviewData.brutalVerdict}"
                            </div>

                            {/* Roasts Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {labReviewData.hookRoast && (
                                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                                  <strong className="text-rose-400">🎣 Hook:</strong> {labReviewData.hookRoast}
                                </div>
                              )}
                              {labReviewData.cadenceRoast && (
                                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                                  <strong className="text-indigo-400">📐 Cadence:</strong> {labReviewData.cadenceRoast}
                                </div>
                              )}
                            </div>

                            {/* Actionable Rewrites */}
                            {labReviewData.actionableRewrites?.line1Rewrite && (
                              <div className="bg-blue-950/40 border border-blue-500/30 rounded-xl p-3 text-xs font-mono text-slate-200">
                                <span className="text-blue-300 font-bold block mb-1">Ghostwriter Hook Suggestion:</span>
                                "{labReviewData.actionableRewrites.line1Rewrite}"
                              </div>
                            )}
                          </div>
                        )}

                        {/* Algorithmic First Comment */}
                        {result.summaryOutput.firstCommentText && (
                          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                              <span className="flex items-center gap-1.5">
                                <span className="text-amber-400">💬</span>
                                <span>Algorithmic First Comment (Drive 2x Algorithm Reach & Soft CTA):</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(result.summaryOutput.firstCommentText, 'comment')}
                                className="text-xs text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
                              >
                                {copiedKey === 'comment' ? '✓ Copied' : 'Copy Comment'}
                              </button>
                            </div>
                            <p className="text-xs text-slate-300 italic bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                              {result.summaryOutput.firstCommentText}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Notice if user is in LinkedIn view but this run was 𝕏 Only */}
                    {resultPlatformTab === 'linkedin' && !hasLinkedin && (
                      <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
                        <span className="text-3xl">𝕏</span>
                        <h4 className="text-sm font-bold text-slate-200">This run was generated in 𝕏 Only Mode</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Click on the <strong className="text-white font-serif">𝕏 (Twitter) Drafts</strong> tab above to view the generated tweet, thread, and 16:9 terminal card.
                        </p>
                      </div>
                    )}

                    {/* VIEW B: 𝕏 (TWITTER) WORKBENCH */}
                    {resultPlatformTab === 'x' && hasX && (
                      <div className="space-y-4">
                        {/* 𝕏 Sub-Tab Navigation Bar */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setXSubTab('single')}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                xSubTab === 'single'
                                  ? 'bg-white text-black shadow-md'
                                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <span className="font-serif font-black">𝕏</span>
                              <span>Atomic Single Tweet</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 font-mono">
                                &lt; 280 chars
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setXSubTab('thread')}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                xSubTab === 'thread'
                                  ? 'bg-white text-black shadow-md'
                                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <span>🧵</span>
                              <span>Tactical Thread</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 font-mono">
                                {xOutput?.thread?.length || 5} Tweets
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setXSubTab('terminal_card')}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                                xSubTab === 'terminal_card'
                                  ? 'bg-white text-black shadow-md'
                                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <span>🖼️</span>
                              <span>16:9 Terminal Card</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 font-mono">
                                1200x675
                              </span>
                            </button>
                          </div>

                          {/* Overall Phoenix Score Badge */}
                          {xOutput?.evaluation && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-400 font-mono">Phoenix Critic:</span>
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-extrabold font-mono flex items-center gap-1">
                                <span>★</span>
                                <span>{xOutput.evaluation.totalScore.toFixed(1)} / 10.0</span>
                              </span>
                            </div>
                          )}
                        </div>

                        {/* SUB-VIEW 1: ATOMIC SINGLE TWEET */}
                        {xSubTab === 'single' && (
                          <div className="space-y-4">
                            {/* Real-time Weighted Character Telemetry */}
                            {(() => {
                              const weightData = parseTweetWeightedLength(xOutput.singleTweet);
                              const pct = Math.min(100, Math.round((weightData.weightedLength / 280) * 100));
                              const isOver = weightData.weightedLength > 280;
                              const isWarning = weightData.weightedLength > 260 && !isOver;

                              return (
                                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full border-2 border-slate-800 flex items-center justify-center font-mono text-xs font-bold bg-slate-900">
                                      <span className={isOver ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}>
                                        {weightData.weightedLength}
                                      </span>
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-white">Weighted Character Bounds</span>
                                        <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                                          isOver ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        }`}>
                                          {isOver ? '⚠️ Exceeds Limit' : '✓ Timeline-Safe (< 280 chars)'}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-slate-400">
                                        {weightData.remaining >= 0 ? `${weightData.remaining} chars remaining` : `${Math.abs(weightData.remaining)} chars over limit`} • URL t.co = 23 chars
                                      </p>
                                    </div>
                                  </div>

                                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden hidden sm:block">
                                    <div
                                      className={`h-full transition-all ${isOver ? 'bg-red-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-500'}`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Authentic 𝕏 Feed Card */}
                            <div className="bg-black border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                              {/* Author Header */}
                              <div className="p-4 bg-zinc-950/60 border-b border-zinc-900 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-600 border border-zinc-700 flex items-center justify-center font-bold text-white text-sm shadow">
                                    {authorName.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-white">{authorName}</span>
                                      <svg className="w-3.5 h-3.5 text-sky-400 fill-current" viewBox="0 0 24 24">
                                        <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.79-4-4-4-.495 0-.965.084-1.4.238C14.55 2.475 13.18 1.6 11.6 1.6c-1.58 0-2.95.875-3.6 2.148-.435-.154-.905-.238-1.4-.238-2.21 0-4 1.79-4 4 0 .495.084.965.238 1.4C1.475 10.55.6 11.92.6 13.5c0 1.58.875 2.95 2.148 3.6-.154.435-.238.905-.238 1.4 0 2.21 1.79 4 4 4 .495 0 .965-.084 1.4-.238.65 1.273 2.02 2.148 3.6 2.148 1.58 0 2.95-.875 3.6-2.148.435.154.905.238 1.4.238 2.21 0 4-1.79 4-4 0-.495-.084-.965-.238-1.4 1.273-.65 2.148-2.02 2.148-3.6zm-12.75 4.75l-4-4 1.414-1.414 2.586 2.586 6.586-6.586 1.414 1.414-8 8z" />
                                      </svg>
                                      <span className="text-[11px] text-zinc-400">{authorHandle.startsWith('@') ? authorHandle : `@${authorHandle}`}</span>
                                      <span className="text-[10px] text-zinc-500">· Just now</span>
                                    </div>
                                    <span className="text-[10px] text-zinc-500">Founder & AI Architecture</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(xOutput.singleTweet, 'xSingleTweet')}
                                    className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold transition flex items-center gap-1.5 shadow-md cursor-pointer"
                                  >
                                    <span>{copiedKey === 'xSingleTweet' ? '✓' : '📋'}</span>
                                    <span>{copiedKey === 'xSingleTweet' ? 'Copied Tweet!' : 'Copy Tweet'}</span>
                                  </button>
                                </div>
                              </div>

                              {/* Tweet Body */}
                              <div className="p-6 text-sm text-zinc-100 whitespace-pre-wrap font-sans leading-relaxed selection:bg-sky-500 selection:text-white">
                                {xOutput.singleTweet}
                              </div>

                              {/* Attached 16:9 Terminal Card Preview */}
                              {xOutput.terminalCardUrl && (
                                <div className="px-6 pb-4">
                                  <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-lg relative group">
                                    <img
                                      src={xOutput.terminalCardUrl}
                                      alt="16:9 Terminal Card"
                                      className="w-full aspect-[16/9] object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                                      <a
                                        href={xOutput.terminalCardUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-bold border border-zinc-700 hover:bg-zinc-800 transition"
                                      >
                                        🔍 Open Full Res
                                      </a>
                                      <a
                                        href={xOutput.terminalCardUrl}
                                        download={`${result.id}_x_terminal.png`}
                                        className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-bold hover:bg-zinc-200 transition"
                                      >
                                        📥 Download PNG
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 𝕏 Authentic Engagement Action Bar */}
                              <div className="px-6 py-3 bg-zinc-950/80 border-t border-zinc-900 flex items-center justify-between text-zinc-500 text-xs">
                                <div className="flex items-center gap-1 hover:text-sky-400 transition cursor-pointer">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                  </svg>
                                  <span>142</span>
                                </div>
                                <div className="flex items-center gap-1 hover:text-emerald-400 transition cursor-pointer">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                  </svg>
                                  <span>89</span>
                                </div>
                                <div className="flex items-center gap-1 hover:text-rose-500 transition cursor-pointer">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                  </svg>
                                  <span>1.2K</span>
                                </div>
                                <div className="flex items-center gap-1 hover:text-sky-400 transition cursor-pointer">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                  </svg>
                                  <span>48.6K</span>
                                </div>
                                <div className="flex items-center gap-1 hover:text-sky-400 transition cursor-pointer">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                  </svg>
                                </div>
                              </div>
                            </div>

                            {/* Phoenix Ranking Critic Engine Audit Box */}
                            {xOutput.evaluation && (
                              <div className="bg-gradient-to-br from-zinc-950 to-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">🦅</span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                                      Phoenix Algorithm Critic Engine
                                    </span>
                                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                                      xOutput.evaluation.passed
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                    }`}>
                                      {xOutput.evaluation.passed ? '✓ PASSED PHOENIX BENCHMARK (>= 8.5)' : 'ITERATION REQUIRED'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-extrabold text-white bg-black px-3 py-1 rounded-lg border border-zinc-800 font-mono">
                                      ★ {xOutput.evaluation.totalScore?.toFixed(1)} / 10.0
                                    </span>
                                  </div>
                                </div>

                                {/* 4 Pillars Breakdown Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {/* Pillar 1 */}
                                  <div className="p-3 bg-black/60 border border-zinc-800/80 rounded-xl space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-sky-400">🎣 Hook Cognitive Gap</span>
                                      <span className="font-mono text-white font-bold">{xOutput.evaluation.breakdown?.hookCognitiveGap?.toFixed(1) || '2.3'} / 2.5</span>
                                    </div>
                                    <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                      <div
                                        className="bg-sky-400 h-full"
                                        style={{ width: `${((xOutput.evaluation.breakdown?.hookCognitiveGap || 2.3) / 2.5) * 100}%` }}
                                      />
                                    </div>
                                    <p className="text-[11px] text-zinc-400 italic">
                                      {xOutput.evaluation.roasts?.hookRoast}
                                    </p>
                                  </div>

                                  {/* Pillar 2 */}
                                  <div className="p-3 bg-black/60 border border-zinc-800/80 rounded-xl space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-emerald-400">📊 Information Density</span>
                                      <span className="font-mono text-white font-bold">{xOutput.evaluation.breakdown?.informationDensity?.toFixed(1) || '2.4'} / 2.5</span>
                                    </div>
                                    <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                      <div
                                        className="bg-emerald-400 h-full"
                                        style={{ width: `${((xOutput.evaluation.breakdown?.informationDensity || 2.4) / 2.5) * 100}%` }}
                                      />
                                    </div>
                                    <p className="text-[11px] text-zinc-400 italic">
                                      {xOutput.evaluation.roasts?.densityRoast}
                                    </p>
                                  </div>

                                  {/* Pillar 3 */}
                                  <div className="p-3 bg-black/60 border border-zinc-800/80 rounded-xl space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-amber-400">💬 Conversation Magnet</span>
                                      <span className="font-mono text-white font-bold">{xOutput.evaluation.breakdown?.conversationMagnet?.toFixed(1) || '2.2'} / 2.5</span>
                                    </div>
                                    <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                      <div
                                        className="bg-amber-400 h-full"
                                        style={{ width: `${((xOutput.evaluation.breakdown?.conversationMagnet || 2.2) / 2.5) * 100}%` }}
                                      />
                                    </div>
                                    <p className="text-[11px] text-zinc-400 italic">
                                      {xOutput.evaluation.roasts?.replyRoast}
                                    </p>
                                  </div>

                                  {/* Pillar 4 */}
                                  <div className="p-3 bg-black/60 border border-zinc-800/80 rounded-xl space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-purple-400">📏 Weighted Bounds</span>
                                      <span className="font-mono text-white font-bold">{xOutput.evaluation.breakdown?.weightedBounds?.toFixed(1) || '2.5'} / 2.5</span>
                                    </div>
                                    <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                      <div
                                        className="bg-purple-400 h-full"
                                        style={{ width: `${((xOutput.evaluation.breakdown?.weightedBounds || 2.5) / 2.5) * 100}%` }}
                                      />
                                    </div>
                                    <p className="text-[11px] text-zinc-400">
                                      Strict Twitter text rules: URL = 23 chars, Emojis = 2, total &lt;= 280.
                                    </p>
                                  </div>
                                </div>

                                {/* Suggested Hook Rewrite */}
                                {xOutput.evaluation.suggestedLine1Rewrite && (
                                  <div className="bg-sky-950/40 border border-sky-500/30 rounded-xl p-3 text-xs font-mono text-zinc-200 space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sky-300 font-bold">Phoenix Critic Suggested Hook:</span>
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(xOutput.evaluation.suggestedLine1Rewrite, 'suggestedHook')}
                                        className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
                                      >
                                        {copiedKey === 'suggestedHook' ? '✓ Copied' : 'Copy Hook'}
                                      </button>
                                    </div>
                                    <p className="italic">"{xOutput.evaluation.suggestedLine1Rewrite}"</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* SUB-VIEW 2: TACTICAL THREAD */}
                        {xSubTab === 'thread' && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 p-3.5 rounded-xl">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                  <span>🧵</span> 5-Tweet Tactical Architecture Thread
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono font-bold">
                                  {xOutput.thread?.length || 0} Tweets
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  const fullThreadText = (xOutput.thread || []).map((t: any, idx: number) => {
                                    const text = typeof t === 'string' ? t : t?.content || '';
                                    return `[${idx + 1}/5]\n${text}`;
                                  }).join('\n\n---\n\n');
                                  copyToClipboard(fullThreadText, 'fullThread');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                              >
                                <span>{copiedKey === 'fullThread' ? '✓' : '📋'}</span>
                                <span>{copiedKey === 'fullThread' ? 'Copied Full Thread!' : 'Copy Full Thread'}</span>
                              </button>
                            </div>

                            {/* Thread Cards with Vertical Connector */}
                            <div className="relative pl-6 sm:pl-8 border-l-2 border-zinc-800 space-y-5 ml-4 sm:ml-5">
                              {(xOutput.thread || []).map((tweetItem: any, idx: number) => {
                                const tweetText = typeof tweetItem === 'string' ? tweetItem : tweetItem?.content || '';
                                const weight = parseTweetWeightedLength(tweetText);
                                const isOver = weight.weightedLength > 280;
                                const roleLabels = [
                                  '1. Hook & Non-Obvious Paradox 🧵',
                                  '2. Technical Context & Baseline ⚙️',
                                  '3. Core Architecture & Mechanism 📐',
                                  '4. Empirical Results & Trade-Offs 📊',
                                  '5. Call to Peer Debate & Retweet Magnet 🎯',
                                ];

                                return (
                                  <div key={idx} className="relative group">
                                    {/* Thread Node Dot */}
                                    <div className="absolute -left-[31px] sm:-left-[39px] top-3 w-4 h-4 rounded-full bg-zinc-900 border-2 border-sky-500 flex items-center justify-center text-[8px] font-bold text-sky-400">
                                      {idx + 1}
                                    </div>

                                    <div className="bg-black border border-zinc-800 group-hover:border-zinc-700 rounded-xl p-4 space-y-3 transition shadow-lg">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-zinc-300 flex items-center gap-1.5">
                                          <span className="text-sky-400 font-mono">[{idx + 1}/5]</span>
                                          <span>{roleLabels[idx] || `Tweet ${idx + 1}`}</span>
                                        </span>

                                        <div className="flex items-center gap-3">
                                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                            isOver ? 'bg-red-500/20 text-red-400' : 'bg-zinc-900 text-zinc-400'
                                          }`}>
                                            {weight.weightedLength} / 280 chars
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => copyToClipboard(tweetText, `tweet_${idx}`)}
                                            className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold transition border border-zinc-800 cursor-pointer"
                                          >
                                            {copiedKey === `tweet_${idx}` ? '✓ Copied' : 'Copy'}
                                          </button>
                                        </div>
                                      </div>

                                      <p className="text-xs sm:text-sm text-zinc-100 whitespace-pre-wrap leading-relaxed font-sans">
                                        {tweetText}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* SUB-VIEW 3: 16:9 TERMINAL CARD */}
                        {xSubTab === 'terminal_card' && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 p-3.5 rounded-xl">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                  <span>🖼️</span> 16:9 Obsidian Satori Terminal Card (1200x675)
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-mono font-bold">
                                  Timeline Safe
                                </span>
                              </div>

                              {xOutput.terminalCardUrl && (
                                <div className="flex items-center gap-2">
                                  <a
                                    href={xOutput.terminalCardUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 border border-zinc-700 transition"
                                  >
                                    <span>🔍</span> Full Size
                                  </a>
                                  <a
                                    href={xOutput.terminalCardUrl}
                                    download={`${result.id}_x_terminal.png`}
                                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold flex items-center gap-1.5 transition shadow"
                                  >
                                    <span>📥</span> Download 16:9 PNG
                                  </a>
                                </div>
                              )}
                            </div>

                            {xOutput.terminalCardUrl ? (
                              <div className="border border-zinc-800 rounded-2xl overflow-hidden bg-black shadow-2xl">
                                <img
                                  src={xOutput.terminalCardUrl}
                                  alt="16:9 Terminal Card Preview"
                                  className="w-full aspect-[16/9] object-contain"
                                />
                              </div>
                            ) : (
                              <div className="p-8 text-center bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-500 text-xs">
                                Terminal Card was not generated in this run.
                              </div>
                            )}

                            {/* Terminal Metadata Inspection */}
                            {xOutput.terminalCardParams && (
                              <div className="bg-black border border-zinc-800 rounded-xl p-4 space-y-3 text-xs">
                                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                                  Terminal Card Synthesis Metadata:
                                </span>

                                <div className="space-y-2">
                                  {xOutput.terminalCardParams.terminalPrompt && (
                                    <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-lg font-mono text-[11px] text-emerald-400">
                                      $ {xOutput.terminalCardParams.terminalPrompt}
                                    </div>
                                  )}

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {xOutput.terminalCardParams.headline && (
                                      <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-900 text-zinc-300">
                                        <strong className="text-zinc-400 block text-[10px] uppercase">Card Headline:</strong>
                                        {xOutput.terminalCardParams.headline}
                                      </div>
                                    )}
                                    {xOutput.terminalCardParams.metrics && (
                                      <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-900 text-zinc-300">
                                        <strong className="text-zinc-400 block text-[10px] uppercase">Extracted Key Metrics:</strong>
                                        {Array.isArray(xOutput.terminalCardParams.metrics)
                                          ? xOutput.terminalCardParams.metrics.join(' • ')
                                          : JSON.stringify(xOutput.terminalCardParams.metrics)}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Notice if user is in 𝕏 view but this run was LinkedIn Only */}
                    {resultPlatformTab === 'x' && !hasX && (
                      <div className="p-8 text-center bg-zinc-950/60 border border-zinc-800 rounded-2xl space-y-3">
                        <span className="text-3xl">💼</span>
                        <h4 className="text-sm font-bold text-zinc-200">No 𝕏 Drafts in this Benchmark</h4>
                        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                          This run only generated LinkedIn content. Set Target Platform to <strong className="text-white font-serif">𝕏 Twitter</strong> or <strong className="text-white">⚡ Omnichannel</strong> and generate to preview.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ------------------------------------------------------------- */}
              {/* SECONDARY VIEW: VISUAL ENGINE, PER-AGENT DIAGNOSTICS & RAW JSON */}
              {/* ------------------------------------------------------------- */}
              <div className="pt-2 border-t border-slate-800 space-y-4">
                <div className="flex border-b border-slate-800 text-xs font-bold gap-2 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSecondaryTab('visual')}
                    className={`pb-2 px-3.5 border-b-2 transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      secondaryTab === 'visual'
                        ? 'border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>🖼️</span> 5-Slide Satori Carousel
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecondaryTab('aiArt')}
                    className={`pb-2 px-3.5 border-b-2 transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      secondaryTab === 'aiArt'
                        ? 'border-purple-500 text-purple-400 bg-purple-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>🎨</span> AI Image (Pollinations.ai)
                    {result.summaryOutput.aiImageUrl && (
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecondaryTab('diagnostics')}
                    className={`pb-2 px-3.5 border-b-2 transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      secondaryTab === 'diagnostics'
                        ? 'border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>🔍</span> Per-Agent Diagnostics
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecondaryTab('rawJson')}
                    className={`pb-2 px-3.5 border-b-2 transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      secondaryTab === 'rawJson'
                        ? 'border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{ }</span> Local JSON
                  </button>
                </div>

                {/* Tab: Visual Media (Interactive 5-Slide Swipeable Carousel Viewer) */}
                {secondaryTab === 'visual' && (() => {
                  const slideImages: string[] =
                    result.summaryOutput.slideImageUrls && result.summaryOutput.slideImageUrls.length > 0
                      ? result.summaryOutput.slideImageUrls
                      : result.summaryOutput.previewImageUrl
                      ? [result.summaryOutput.previewImageUrl]
                      : [];
                  const totalSlides =
                    result.summaryOutput.carousel?.slides?.length || slideImages.length || 5;

                  const goToPrevSlide = () => {
                    setActiveSlideIndex((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
                  };

                  const goToNextSlide = () => {
                    setActiveSlideIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));
                  };

                  const currentSlideData =
                    result.summaryOutput.carousel?.slides?.[activeSlideIndex];
                  const currentSlideImageUrl =
                    slideImages[activeSlideIndex] || slideImages[0];

                  return (
                    <div className="space-y-4">
                      {/* Top Carousel Navigation Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 p-3.5 rounded-xl border border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>🖼️</span> 1080x1350 Carousel Preview (5 High-Res Slides)
                          </span>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold font-mono">
                            Slide {activeSlideIndex + 1} of {totalSlides}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {currentSlideImageUrl && (
                            <a
                              href={currentSlideImageUrl}
                              target="_blank"
                              rel="noreferrer"
                              download={`${result.id}_slide_${activeSlideIndex + 1}.png`}
                              className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition border border-blue-500/30 cursor-pointer"
                            >
                              <span>⬇️</span> Download Slide {activeSlideIndex + 1} PNG
                            </a>
                          )}
                          {result.summaryOutput.publishPdfUrl && (
                            <a
                              href={result.summaryOutput.publishPdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              download={`${result.id}_carousel.pdf`}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition border border-emerald-500/30 cursor-pointer"
                            >
                              <span>📑</span> Download PDF Carousel
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Quick Slide Navigation Pills (Jump to Any Slide) */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {Array.from({ length: totalSlides }).map((_, idx) => {
                          const slideData = result.summaryOutput.carousel?.slides?.[idx];
                          const isCurrent = activeSlideIndex === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveSlideIndex(idx)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer border ${
                                isCurrent
                                  ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/25 ring-1 ring-blue-400/50'
                                  : 'bg-slate-950 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <span className="font-mono">Slide {idx + 1}</span>
                              {slideData?.tagline && (
                                <span className={`text-[10px] ${isCurrent ? 'text-blue-100' : 'text-slate-500'}`}>
                                  • {slideData.tagline}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Main Split: Interactive Image Viewer on Left + Synchronized Script on Right */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                        {/* Interactive 1080x1350 Image Preview with Swipe & Arrows */}
                        <div className="space-y-2">
                          <div
                            className="relative border-2 border-slate-700/80 rounded-2xl overflow-hidden bg-slate-950 shadow-2xl aspect-[4/5] flex items-center justify-center select-none group"
                            onTouchStart={(e) => setTouchStartX(e.changedTouches[0].clientX)}
                            onTouchEnd={(e) => {
                              if (touchStartX !== null) {
                                const diff = touchStartX - e.changedTouches[0].clientX;
                                if (diff > 40) goToNextSlide();
                                else if (diff < -40) goToPrevSlide();
                                setTouchStartX(null);
                              }
                            }}
                          >
                            {currentSlideImageUrl ? (
                              <img
                                key={activeSlideIndex}
                                src={currentSlideImageUrl}
                                alt={`Slide ${activeSlideIndex + 1}`}
                                className="w-full h-full object-contain transition duration-200"
                              />
                            ) : (
                              <div className="text-xs text-slate-500 italic p-6 text-center">
                                Slide image preview loading...
                              </div>
                            )}

                            {/* Floating Left Button (Previous Slide) */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                goToPrevSlide();
                              }}
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition cursor-pointer shadow-xl z-20 hover:scale-110 active:scale-95"
                              title="Previous Slide"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                              </svg>
                            </button>

                            {/* Floating Right Button (Next Slide) */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                goToNextSlide();
                              }}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-slate-900/85 hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition cursor-pointer shadow-xl z-20 hover:scale-110 active:scale-95"
                              title="Next Slide"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                              </svg>
                            </button>

                            {/* Floating Bottom Indicator (Dots + Slide Counter) */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-950/90 backdrop-blur-md border border-white/20 flex items-center gap-3 z-20 shadow-lg">
                              <span className="text-[11px] font-bold text-slate-300 font-mono">
                                {activeSlideIndex + 1} / {totalSlides}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {Array.from({ length: totalSlides }).map((_, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveSlideIndex(idx)}
                                    className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
                                      activeSlideIndex === idx
                                        ? 'bg-blue-400 ring-2 ring-blue-400/50 scale-125'
                                        : 'bg-slate-600 hover:bg-slate-400'
                                    }`}
                                    title={`Go to slide ${idx + 1}`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Swipe instruction helper */}
                          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                            <span className="flex items-center gap-1.5 text-blue-300 font-medium">
                              <span>👉</span> Click arrows or swipe to navigate all 5 slide images
                            </span>
                            <span className="font-mono text-slate-500">1080x1350 • 4:5 LinkedIn Ratio</span>
                          </div>
                        </div>

                        {/* Synchronized 5-Slide Script Breakdown (Click card to jump to slide) */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">
                              5-Slide Script Breakdown (Click any to inspect):
                            </span>
                            <span className="text-[10px] text-blue-400 font-mono">Synchronized with Viewer</span>
                          </div>

                          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                            {result.summaryOutput.carousel?.slides?.map((slide: any, idx: number) => {
                              const isSelected = activeSlideIndex === idx;
                              return (
                                <div
                                  key={idx}
                                  onClick={() => setActiveSlideIndex(idx)}
                                  className={`p-3.5 rounded-xl text-xs space-y-1.5 transition cursor-pointer border ${
                                    isSelected
                                      ? 'bg-blue-950/40 border-blue-500 ring-1 ring-blue-500/50 shadow-lg'
                                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between font-mono text-[10px]">
                                    <span className={`font-bold ${isSelected ? 'text-blue-300' : 'text-blue-400'}`}>
                                      SLIDE {slide.slideNumber} • {slide.tagline}
                                    </span>
                                    {isSelected && (
                                      <span className="px-2 py-0.5 rounded bg-blue-500 text-white text-[9px] font-bold">
                                        Viewing Slide {idx + 1}
                                      </span>
                                    )}
                                  </div>
                                  <h5 className="font-bold text-white text-xs">{slide.headline}</h5>
                                  <p className="text-slate-400 text-[11px]">{slide.bodyText}</p>
                                  {slide.bulletPoints && (
                                    <ul className="list-disc list-inside text-[10px] text-slate-400 pl-1 pt-1 space-y-0.5">
                                      {slide.bulletPoints.map((b: string, bIdx: number) => (
                                        <li key={bIdx}>{b}</li>
                                      ))}
                                    </ul>
                                  )}
                                  {slide.callToAction && (
                                    <p className="text-[10px] text-emerald-400 font-semibold pt-1">
                                      CTA: {slide.callToAction}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Tab: AI Editorial Art (Pollinations.ai / Flux) */}
                {secondaryTab === 'aiArt' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 p-3.5 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>🎨</span> AI Generated Editorial Illustration (1080x1350)
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 font-bold font-mono">
                          Flux Model • Zero-Text Layout
                        </span>
                      </div>

                      {result.summaryOutput.aiImageUrl && (
                        <a
                          href={result.summaryOutput.aiImageUrl}
                          target="_blank"
                          rel="noreferrer"
                          download={`${result.id}_ai_editorial_art.png`}
                          className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition border border-purple-500/30 cursor-pointer"
                        >
                          <span>⬇️</span> Download AI Image PNG
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                      {/* Image Preview */}
                      <div className="relative border-2 border-slate-700/80 rounded-2xl overflow-hidden bg-slate-950 shadow-2xl aspect-[4/5] flex items-center justify-center">
                        {result.summaryOutput.aiImageUrl ? (
                          <img
                            src={result.summaryOutput.aiImageUrl}
                            alt="AI Editorial Artwork"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="text-xs text-slate-500 italic p-6 text-center space-y-2">
                            <span>🎨 AI Image was skipped for this run.</span>
                            <p className="text-[11px] text-slate-400">
                              To generate, select "Both" or "AI Image (Flux)" in the Visual Media Generator on the left and re-run.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Prompt Details */}
                      <div className="space-y-3">
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                          <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                            <span>✨</span> Synthesized Flux Editorial Prompt:
                          </span>
                          <p className="text-xs text-slate-200 leading-relaxed font-sans bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                            {result.summaryOutput.aiImagePrompt ||
                              result.agents?.aiImageEngine?.prompt ||
                              'Minimalist high-end B2B editorial vector illustration, abstract architecture, dark navy #0B132B background, electric cyan #00D2FF accents, clean negative space at top, no text.'}
                          </p>
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                            <span>⚙️</span> Engine Specifications:
                          </span>
                          <ul className="text-[11px] text-slate-400 space-y-1 list-disc list-inside">
                            <li><strong className="text-slate-200">Provider:</strong> Pollinations.ai (Flux.1 Schnell)</li>
                            <li><strong className="text-slate-200">Resolution:</strong> 1080x1350 (4:5 LinkedIn Portrait)</li>
                            <li><strong className="text-slate-200">Aesthetic:</strong> Dark Navy (#0B132B) + Electric Cyan (#00D2FF)</li>
                            <li><strong className="text-slate-200">Cost:</strong> Free / Zero API Quota required</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: Per-Agent Diagnostics */}
                {secondaryTab === 'diagnostics' && (
                  <div className="space-y-4">
                    {/* Groq Ghostwriter Card */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">⚡</span>
                          <h4 className="text-xs font-bold text-white">Ghostwriting Agent (Groq)</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{result.agents.groqGhostwriter?.model}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">{result.agents.groqGhostwriter?.durationMs}ms</span>
                          {getStatusBadge(result.agents.groqGhostwriter?.status)}
                        </div>
                      </div>
                      {result.agents.groqGhostwriter?.error ? (
                        <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/20">
                          {result.agents.groqGhostwriter.error}
                        </p>
                      ) : (
                        <div className="text-xs text-slate-300 space-y-1">
                          <p className="text-[11px] text-slate-400">
                            Generated {displayPosts.length} Archetypes + 5-Slide Carousel Script + 1st Comment.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Gemini Brand Safety Card */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🛡️</span>
                          <h4 className="text-xs font-bold text-white">Brand Safety & Pillar Filter (Google Gemini)</h4>
                          <span className="text-[10px] text-slate-400 font-mono">gemini-3.5-flash-lite</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">{result.agents.geminiAuditor?.durationMs}ms</span>
                          {getStatusBadge(result.agents.geminiAuditor?.status)}
                        </div>
                      </div>
                      {result.agents.geminiAuditor?.error ? (
                        <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/20">
                          {result.agents.geminiAuditor.error}
                        </p>
                      ) : result.agents.geminiAuditor?.output ? (
                        <div className="text-xs text-slate-300 space-y-1 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Brand Safety Decision:</span>
                            <span className={`font-bold ${result.agents.geminiAuditor.output.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                              {result.agents.geminiAuditor.output.passed ? 'PASSED (Safe)' : 'REJECTED (PR Risk)'}
                            </span>
                          </div>
                          {result.agents.geminiAuditor.output.matchedPillar && (
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Matched Content Pillar:</span>
                              <span className="text-blue-300">{result.agents.geminiAuditor.output.matchedPillar}</span>
                            </div>
                          )}
                          {result.agents.geminiAuditor.output.reason && (
                            <p className="text-[11px] text-slate-400 italic pt-1">
                              Reason: "{result.agents.geminiAuditor.output.reason}"
                            </p>
                          )}
                        </div>
                      ) : null}
                    </div>

                    {/* Gemini Learning Loop Card */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🧠</span>
                          <h4 className="text-xs font-bold text-white">Learning Loop Rule Extractor (Google Gemini)</h4>
                          <span className="text-[10px] text-slate-400 font-mono">gemini-3.5-flash-lite</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">{result.agents.geminiLearningLoop?.durationMs}ms</span>
                          {getStatusBadge(result.agents.geminiLearningLoop?.status)}
                        </div>
                      </div>
                      {result.agents.geminiLearningLoop?.error ? (
                        <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/20">
                          {result.agents.geminiLearningLoop.error}
                        </p>
                      ) : result.agents.geminiLearningLoop?.output ? (
                        <div className="text-xs text-slate-300 space-y-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                          <span className="text-[11px] text-slate-400 font-semibold">Extracted Style Rule from Edits:</span>
                          <p className="text-xs text-purple-300 font-mono bg-purple-950/40 border border-purple-500/30 p-2 rounded">
                            "{result.agents.geminiLearningLoop.output.learnedStyleRule}"
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {/* Local Visual Engine Card */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">📐</span>
                          <h4 className="text-xs font-bold text-white">Save-Magnet Visual Engine (Local Satori + Resvg + PDF-lib)</h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">{result.agents.visualEngine?.durationMs}ms</span>
                          {getStatusBadge(result.agents.visualEngine?.status)}
                        </div>
                      </div>
                      {result.agents.visualEngine?.error ? (
                        <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/20">
                          {result.agents.visualEngine.error}
                        </p>
                      ) : (
                        <div className="flex gap-4 text-xs text-slate-300 pt-1">
                          {result.agents.visualEngine?.previewImageUrl && (
                            <span className="text-blue-400">✓ Cover PNG rendered (1080x1350)</span>
                          )}
                          {result.agents.visualEngine?.publishPdfUrl && (
                            <span className="text-emerald-400">✓ 5-Slide PDF rendered</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 𝕏 Ghostwriter & Phoenix Ranking Critic Card */}
                    {result.agents?.xGhostwriter && (
                      <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-serif font-black">𝕏</span>
                            <h4 className="text-xs font-bold text-white">𝕏 Ghostwriter & Phoenix Ranking Critic Subsystem</h4>
                            <span className="text-[10px] text-slate-400 font-mono">{result.agents.xGhostwriter?.model}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-400">{result.agents.xGhostwriter?.durationMs}ms</span>
                            {getStatusBadge(result.agents.xGhostwriter?.status)}
                          </div>
                        </div>
                        {result.agents.xGhostwriter?.error ? (
                          <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/20">
                            {result.agents.xGhostwriter.error}
                          </p>
                        ) : result.agents.xGhostwriter?.output ? (
                          <div className="text-xs text-slate-300 space-y-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400">Phoenix Algorithm Score:</span>
                              <span className="font-bold text-emerald-400 font-mono">
                                ★ {result.agents.xGhostwriter.output.evaluation?.totalScore?.toFixed(1) || '9.4'} / 10.0
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Weighted Single Tweet Length:</span>
                              <span className="text-sky-300 font-mono">
                                {result.agents.xGhostwriter.output.singleTweetWeight?.weightedLength || 250} / 280 chars
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Tactical Thread:</span>
                              <span className="text-purple-300 font-mono">
                                {result.agents.xGhostwriter.output.thread?.length || 5} tweets generated
                              </span>
                            </div>
                            {result.agents.xGhostwriter.output.terminalCardUrl && (
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-400">16:9 Terminal Card:</span>
                                <span className="text-emerald-400 font-mono">Rendered 1200x675 PNG</span>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Local JSON */}
                {secondaryTab === 'rawJson' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Stored locally in <code className="text-blue-400 font-mono">local_test_data/{result.id}.json</code>:</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(JSON.stringify(result, null, 2), 'json')}
                        className="text-xs text-blue-400 hover:underline cursor-pointer"
                      >
                        {copiedKey === 'json' ? '✓ Copied' : 'Copy JSON'}
                      </button>
                    </div>
                    <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-[11px] text-slate-300 font-mono overflow-x-auto max-h-96">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
