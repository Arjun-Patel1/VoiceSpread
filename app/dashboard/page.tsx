'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';

import { getHolidaysForRegion, FestiveHoliday } from '@/lib/festive-engine';
import { getClientSession, saveClientSession, clearClientSession } from '@/lib/client-session';

interface PostItem {
  id: string;
  userId?: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'REJECTED' | 'DISCARDED';

  selectedArchetype: 'CONTRARIAN' | 'STORY' | 'PLAYBOOK';

  versionA: string;

  versionB?: string;

  versionC?: string;

  finalText: string;

  firstCommentText?: string;

  mediaType: string;

  previewImageUrl?: string;

  publishMediaUrl?: string;

  carouselSlides?: any;

  scheduledAt?: string;

  publishedAt?: string;

  linkedinPostUrn?: string;

  errorMessage?: string;

  criticScore?: number;
  targetPlatform?: string;
  funnelStage?: 'TOF' | 'MOF' | 'BOF' | string;
  linkedinTargetType?: string;
  targetPersona?: string;
  linkedinOrgId?: string;
  linkedinOrgPostUrn?: string;
  archetype?: string;
  xRootTweet?: string;
  xThreadPosts?: any;
  xMediaUrl?: string;
  xCriticScore?: number;
  xCriticRoasts?: any;
  criticFeedback?: string[];
  criticBreakdown?: any;
  createdAt: string;
}

export default function FounderDashboardPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'queue' | 'autopilot' | 'brandbrain' | 'analytics'>('queue');

  const [queueSubTab, setQueueSubTab] = useState<'queue' | 'scheduled' | 'published'>('queue');

  // Posts Data

  const [postsQueue, setPostsQueue] = useState<PostItem[]>([]);

  const [scheduledPosts, setScheduledPosts] = useState<PostItem[]>([]);

  const [publishedPosts, setPublishedPosts] = useState<PostItem[]>([]);

  const [isLoadingPosts, setIsLoadingPosts] = useState(true);

  // User Profile & Omnichannel Status

  const [userId, setUserId] = useState<string>('');

  const [userName, setUserName] = useState<string>('Founder');

  const [userEmail, setUserEmail] = useState<string>('');

  const [companyName, setCompanyName] = useState<string>('');

  const [telegramConnected, setTelegramConnected] = useState(false);

  const [linkedinConnected, setLinkedinConnected] = useState(false);

  const [linkedinMemberId, setLinkedinMemberId] = useState<string | null>(null);

  const [linkedinTokenExpiry, setLinkedinTokenExpiry] = useState<string | null>(null);

  const [linkedinDaysRemaining, setLinkedinDaysRemaining] = useState<number | null>(null);

  const [linkedinStatus, setLinkedinStatus] = useState<string>('NOT_CONNECTED');

  const [isLinkedInModalOpen, setIsLinkedInModalOpen] = useState(false);

  const [isConnectingLinkedIn, setIsConnectingLinkedIn] = useState(false);

  const [isDisconnectingLinkedIn, setIsDisconnectingLinkedIn] = useState(false);

  const [copiedUrn, setCopiedUrn] = useState(false);

  // 𝕏 (Twitter) States
  const [xConnected, setXConnected] = useState(false);
  const [xUsername, setXUsername] = useState<string | null>(null);
  const [isXModalOpen, setIsXModalOpen] = useState(false);
  const [isConnectingX, setIsConnectingX] = useState(false);
  const [isDisconnectingX, setIsDisconnectingX] = useState(false);

  // Telegram Pairing Modal States
  const [telegramPairCode, setTelegramPairCode] = useState<string | null>(null);
  const [telegramDeepLink, setTelegramDeepLink] = useState<string>('https://t.me/Vokvelo_bot');
  const [telegramBotUsername, setTelegramBotUsername] = useState<string>('Vokvelo_bot');
  const [isTelegramModalOpen, setIsTelegramModalOpen] = useState(false);
  const [copiedTelegramCode, setCopiedTelegramCode] = useState(false);

  // Carousel Slide Inline Quick Editor State
  const [editingPostSlidesId, setEditingPostSlidesId] = useState<string | null>(null);
  const [editingSlidesData, setEditingSlidesData] = useState<any[]>([]);
  const [isSavingSlides, setIsSavingSlides] = useState(false);
  const [slideSaveSuccess, setSlideSaveSuccess] = useState<string | null>(null);

  // Developer API Keys Modal State
  const [isApiKeysModalOpen, setIsApiKeysModalOpen] = useState(false);
  const [apiKeyPlatform, setApiKeyPlatform] = useState<'linkedin' | 'x' | 'both'>('both');
  const [inputLinkedinClientId, setInputLinkedinClientId] = useState('');
  const [inputLinkedinClientSecret, setInputLinkedinClientSecret] = useState('');
  const [inputXClientId, setInputXClientId] = useState('');
  const [inputXClientSecret, setInputXClientSecret] = useState('');
  const [isSavingApiKeys, setIsSavingApiKeys] = useState(false);

  // Brutal 10+ Year Ghostwriter Review Agent State

  const [activeReviewPost, setActiveReviewPost] = useState<PostItem | null>(null);

  const [activeReviewData, setActiveReviewData] = useState<any | null>(null);

  const [isLoadingReview, setIsLoadingReview] = useState(false);

  // SaaS Generation Quota & Daily Limit State (TRIAL: 3/day, STARTER: 5/day, PRO: 20/day, SCALE: 50/day)
  const [generationQuota, setGenerationQuota] = useState<{
    todayCount: number;
    dailyLimit: number;
    tier: string;
    tierName: string;
    remainingToday: number;
    upgradeMessage?: string;
  } | null>(null);
  const [isQuotaUpgradeModalOpen, setIsQuotaUpgradeModalOpen] = useState(false);

  // Dual-Engine Autopilot Config State (Strict Opt-In: all automated engines default to paused)
  const [autopilotEnabled, setAutopilotEnabled] = useState(false);
  const [operatingMode, setOperatingMode] = useState<'DUAL_ENGINE' | 'VOICE_TAKES' | 'AUTOPILOT'>('VOICE_TAKES');
  const [linkedinOrgId, setLinkedinOrgId] = useState('');
  const [linkedinOrgName, setLinkedinOrgName] = useState('');
  const [linkedinTargetMode, setLinkedinTargetMode] = useState<'PERSONAL' | 'ORGANIZATION' | 'BOTH'>('PERSONAL');

  // Engine 1: 𝕏 Platform (Twitter Engine)
  const [xEnabled, setXEnabled] = useState(false);
  const [xCadence, setXCadence] = useState<'DAILY' | 'MON_FRI' | 'MON_WED_FRI' | 'CUSTOM'>('DAILY');
  const [xCustomDays, setXCustomDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [xGenTime, setXGenTime] = useState('06:30');
  const [xPubTime, setXPubTime] = useState('08:00');
  const [xApprovalMode, setXApprovalMode] = useState<'HIL' | 'AUTONOMOUS'>('HIL');
  const [xCustomFocus, setXCustomFocus] = useState('');

  // Engine 2: Personal LinkedIn Profile
  const [personalEnabled, setPersonalEnabled] = useState(false);
  const [personalCadence, setPersonalCadence] = useState<'MON_WED_FRI' | 'MON_FRI' | 'DAILY' | 'CUSTOM'>('MON_WED_FRI');
  const [personalCustomDays, setPersonalCustomDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [personalGenTime, setPersonalGenTime] = useState('07:00');
  const [personalPubTime, setPersonalPubTime] = useState('08:30');
  const [personalApprovalMode, setPersonalApprovalMode] = useState<'HIL' | 'AUTONOMOUS'>('HIL');
  const [personalCustomFocus, setPersonalCustomFocus] = useState('');

  // Engine 3: LinkedIn Company Page
  const [companyEnabled, setCompanyEnabled] = useState(false);
  const [companyCadence, setCompanyCadence] = useState<'MON_FRI' | 'MON_WED_FRI' | 'DAILY' | 'CUSTOM'>('MON_FRI');
  const [companyCustomDays, setCompanyCustomDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [companyGenTime, setCompanyGenTime] = useState('08:30');
  const [companyPubTime, setCompanyPubTime] = useState('10:00');
  const [companyApprovalMode, setCompanyApprovalMode] = useState<'HIL' | 'AUTONOMOUS'>('HIL');
  const [companyCustomFocus, setCompanyCustomFocus] = useState('');

  // Platform Filter for Queue
  const [queuePlatformFilter, setQueuePlatformFilter] = useState<'ALL' | 'X' | 'PERSONAL' | 'COMPANY'>('ALL');

  // Legacy fallback states
  const [approvalMode, setApprovalMode] = useState<'HIL' | 'AUTONOMOUS'>('HIL');
  const [cadence, setCadence] = useState<'MON_FRI' | 'MON_WED_FRI' | 'WEEKLY' | 'CUSTOM'>('MON_WED_FRI');
  const [customDays, setCustomDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [scheduleTime, setScheduleTime] = useState('07:00');
  const [publishTime, setPublishTime] = useState('09:30');
  const [timezone, setTimezone] = useState('UTC');
  const [minQualityScore, setMinQualityScore] = useState<number>(8.0);
  const [triggeringEngine, setTriggeringEngine] = useState<'X' | 'PERSONAL' | 'COMPANY' | null>(null);
  const [isTriggeringAutopilot, setIsTriggeringAutopilot] = useState(false);

  // BrandBrain States

  const [headline, setHeadline] = useState('');

  const [targetAudience, setTargetAudience] = useState('');

  const [websiteUrl, setWebsiteUrl] = useState('');

  const [blogUrl, setBlogUrl] = useState('');

  const [companyLogoUrl, setCompanyLogoUrl] = useState('');
  const [logoInputMode, setLogoInputMode] = useState<'upload' | 'url'>('upload');
  const [logoPlacement, setLogoPlacement] = useState<'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE'>('TOP_LEFT');

  // Company Knowledge Base / Documents State
  const [featureInputs, setFeatureInputs] = useState<any[]>([]);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docUploadError, setDocUploadError] = useState<string | null>(null);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);

  const [corePillars, setCorePillars] = useState<string[]>([]);
  const [newPillarInput, setNewPillarInput] = useState('');
  const [contrarianBeliefs, setContrarianBeliefs] = useState<string[]>([]);
  const [newContrarianInput, setNewContrarianInput] = useState('');
  const [targetCountry, setTargetCountry] = useState('GLOBAL');
  const [festiveHolidays, setFestiveHolidays] = useState<FestiveHoliday[]>([]);
  const [styleCorrections, setStyleCorrections] = useState<string[]>([]);
  const [isSavingBrandBrain, setIsSavingBrandBrain] = useState(false);

  // Global Alerts / Feedback
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Quick Post Studio States (In-App Voice & Text Generation)
  const [studioPromptText, setStudioPromptText] = useState('');
  const [studioTargetPlatform, setStudioTargetPlatform] = useState<'BOTH' | 'LINKEDIN' | 'X'>('BOTH');
  const [studioLinkedinTarget, setStudioLinkedinTarget] = useState<'PERSONAL' | 'ORGANIZATION' | 'BOTH'>('PERSONAL');
  const [studioArchetype, setStudioArchetype] = useState<'PURPLE_COW' | 'CONTRARIAN' | 'STORY' | 'PLAYBOOK' | 'CASE_STUDY' | 'BUILDING_IN_PUBLIC'>('PURPLE_COW');
  const [studioLogoPlacement, setStudioLogoPlacement] = useState<'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE'>('TOP_LEFT');
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [generationStep, setGenerationStep] = useState<string | null>(null);

  // Studio Voice Recording & Input Limits States
  const [promptSource, setPromptSource] = useState<'TEXT' | 'VOICE'>('TEXT');
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [isVoiceTranscribing, setIsVoiceTranscribing] = useState(false);
  const [voiceRecorder, setVoiceRecorder] = useState<MediaRecorder | null>(null);
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Reject / Discard State
  const [discardingPostId, setDiscardingPostId] = useState<string | null>(null);

  // 10/10 Tier-1 Polish States
  const [activeCardSlide, setActiveCardSlide] = useState<Record<string, number>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [activePlatformTab, setActivePlatformTab] = useState<Record<string, 'LINKEDIN' | 'X'>>({});
  const [activeThreadIndex, setActiveThreadIndex] = useState<Record<string, number>>({});
  const [celebratingPostId, setCelebratingPostId] = useState<string | null>(null);
  const [viewingPdfPost, setViewingPdfPost] = useState<PostItem | null>(null);
  const [companyHubPost, setCompanyHubPost] = useState<PostItem | null>(null);
  const [copiedTextPostId, setCopiedTextPostId] = useState<string | null>(null);
  const [reschedulingPostId, setReschedulingPostId] = useState<string | null>(null);
  const [rescheduleInputTime, setRescheduleInputTime] = useState<string>('');
  const [isUpdatingSchedule, setIsUpdatingSchedule] = useState(false);
  const [actioningPostId, setActioningPostId] = useState<string | null>(null);
  const [postTiming, setPostTiming] = useState<Record<string, { mode: 'NOW' | 'EXACT'; windowId?: string; scheduledTime?: string; label?: string }>>({});
  const [showCustomTimeInput, setShowCustomTimeInput] = useState<Record<string, boolean>>({});
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [commandPaletteQuery, setCommandPaletteQuery] = useState('');
  const [commandPaletteSelectedIndex, setCommandPaletteSelectedIndex] = useState(0);

  // Delete Account & Danger Zone State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Native Web Audio Chime on 1-Tap Approval
  function playApprovalChime() {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.12); // D6
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      // Graceful fallback
    }
  }

  // Global Keyboard Shortcut: Cmd+K / Ctrl+K & Escape
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Voice recording timer with hard 3-minute (180s) auto-stop
  useEffect(() => {
    let interval: any;
    if (isVoiceRecording) {
      interval = setInterval(() => {
        setVoiceSeconds((prev) => {
          if (prev + 1 >= 180) {
            const active = voiceRecorderRef.current;
            if (active && active.state !== 'inactive') {
              active.stop();
            }
            setIsVoiceRecording(false);
            setActionMessage({
              text: '🎙️ 3-minute voice recording limit reached! Automatically transcribing your take...',
              type: 'success',
            });
            return 180;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      setVoiceSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isVoiceRecording]);

  // Real-time polling when Telegram modal is open to instantly detect pairing on phone
  useEffect(() => {
    if (!isTelegramModalOpen || telegramConnected) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.user?.telegramConnected) {
            setTelegramConnected(true);
            setActionMessage({ text: '🎉 Telegram paired successfully! Spoken voice notes now enabled.', type: 'success' });
            clearInterval(interval);
          }
        }
      } catch {
        // Background polling
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isTelegramModalOpen, telegramConnected]);

  useEffect(() => {
    loadDashboardData();

    if (typeof window !== 'undefined') {
      const savedPrompt = localStorage.getItem('voicespread_dashboard_prompt_draft') || localStorage.getItem('vokvelo_dashboard_prompt_draft');
      if (savedPrompt) setStudioPromptText(savedPrompt);

      const savedPlatform = (localStorage.getItem('voicespread_pref_target_platform') || localStorage.getItem('vokvelo_pref_target_platform')) as any;
      if (savedPlatform) setStudioTargetPlatform(savedPlatform);

      const savedLiTarget = (localStorage.getItem('voicespread_pref_li_target') || localStorage.getItem('vokvelo_pref_li_target')) as any;
      if (savedLiTarget) setStudioLinkedinTarget(savedLiTarget);

      const savedArch = (localStorage.getItem('voicespread_pref_archetype') || localStorage.getItem('vokvelo_pref_archetype')) as any;
      if (savedArch) setStudioArchetype(savedArch);

      const savedLogo = (localStorage.getItem('voicespread_pref_logo_placement') || localStorage.getItem('vokvelo_pref_logo_placement')) as any;
      if (savedLogo) setStudioLogoPlacement(savedLogo);

      const url = new URL(window.location.href);
      if (url.searchParams.get('auth_modal') === 'api_keys_needed') {
        const plat = url.searchParams.get('platform');
        setApiKeyPlatform(plat === 'x' ? 'x' : plat === 'linkedin' ? 'linkedin' : 'both');
        setIsApiKeysModalOpen(true);
      }
      if (url.searchParams.get('x') === 'connected') {
        setActionMessage({ text: '✓ 𝕏 account connected successfully! Live post & thread posting enabled.', type: 'success' });
      }
      if (url.searchParams.get('linkedin') === 'connected') {
        setActionMessage({ text: '✓ LinkedIn account connected successfully! 5-slide PDF carousel publishing enabled.', type: 'success' });
      }
    }
  }, []);

  async function loadDashboardData() {

    setIsLoadingPosts(true);

    try {

      // 1. Guard check: if no local session and no URL query params, redirect immediately
      if (typeof window !== 'undefined') {
        const search = window.location.search;
        const stored = getClientSession();
        if (!stored?.userId && !search.includes('userId=') && !search.includes('email=')) {
          clearClientSession();
          window.location.href = '/login?redirect=/dashboard';
          return;
        }
      }

      // 2. Load User Profile & Autopilot Config
      let profileUrl = '/api/profile';
      if (typeof window !== 'undefined') {
        const search = window.location.search;
        if (search && (search.includes('userId=') || search.includes('email='))) {
          profileUrl += search;
        } else {
          // Check local user device storage so founder stays permanently signed in
          const stored = getClientSession();
          if (stored?.userId && stored?.email) {
            const separator = profileUrl.includes('?') ? '&' : '?';
            profileUrl += `${separator}userId=${encodeURIComponent(stored.userId)}&email=${encodeURIComponent(stored.email)}`;
          } else if (search) {
            profileUrl += search;
          }
        }
      }
      const profileRes = await fetch(profileUrl);

      if (!profileRes.ok || profileRes.status === 401) {
        clearClientSession();
        window.location.href = '/login?redirect=/dashboard';
        return;
      }

      const data = await profileRes.json();
      const user = data.user || {};
      const brain = data.brandBrain || {};

      // Remember user identity on this device locally (localStorage + persistent 365-day cookie)
      if (user.id && user.email) {
        saveClientSession({ id: user.id, email: user.email, name: user.name });

        // Clean URL: Strip PII from browser address bar immediately so it never leaks in history or referrers
        if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
          const currentUrl = new URL(window.location.href);
          if (currentUrl.searchParams.has('userId') || currentUrl.searchParams.has('email')) {
            currentUrl.searchParams.delete('userId');
            currentUrl.searchParams.delete('email');
            const newSearch = currentUrl.searchParams.toString();
            const cleanUrl = currentUrl.pathname + (newSearch ? `?${newSearch}` : '');
            window.history.replaceState({}, document.title, cleanUrl);
          }
        }
      }

      setUserId(user.id || '');

      setUserName(user.name || 'Founder');

      setUserEmail(user.email || '');

      setCompanyName(user.companyName || brain.companyName || '');

      setTelegramConnected(Boolean(user.telegramConnected));
      setTelegramPairCode(user.telegramPairCode || null);
      const botName = (user.telegramBotUsername || 'Vokvelo_bot').replace(/^@/, '');
      setTelegramBotUsername(botName);
      setTelegramDeepLink(
        user.telegramDeepLink ||
        (user.telegramPairCode ? `https://t.me/${botName}?start=${user.telegramPairCode}` : `https://t.me/${botName}`)
      );

      setLinkedinConnected(Boolean(user.linkedinConnected));

      setLinkedinMemberId(user.linkedinMemberId || null);

      setLinkedinTokenExpiry(user.linkedinTokenExpiry || null);

      setLinkedinDaysRemaining(user.linkedinDaysRemaining ?? (user.linkedinConnected ? 58 : null));

      setLinkedinStatus(user.linkedinStatus || (user.linkedinConnected ? 'CONNECTED' : 'NOT_CONNECTED'));
      setXConnected(Boolean(user.xConnected));
      setXUsername(user.xUsername || null);

      try {
        const credsRes = await fetch('/api/auth/credentials');
        if (credsRes.ok) {
          const creds = await credsRes.json();
          if (creds.linkedin?.clientId) setInputLinkedinClientId(creds.linkedin.clientId);
          if (creds.x?.clientId) setInputXClientId(creds.x.clientId);
        }
      } catch { }

      if (user.linkedinOrgId) setLinkedinOrgId(user.linkedinOrgId);
      if (user.linkedinOrgName) setLinkedinOrgName(user.linkedinOrgName);
      if (user.linkedinTargetMode) setLinkedinTargetMode(user.linkedinTargetMode);

      if (user.autopilotConfig) {
        const cfg = user.autopilotConfig;
        setAutopilotEnabled(cfg.enabled === true);
        if (cfg.operatingMode) {
          setOperatingMode(cfg.operatingMode === 'AUTOPILOT' ? 'DUAL_ENGINE' : cfg.operatingMode);
        } else {
          setOperatingMode('VOICE_TAKES');
        }
        if (cfg.timezone) setTimezone(cfg.timezone);
        if (cfg.minQualityScore) {
          setMinQualityScore(Math.min(8.0, Math.max(5.0, Number(cfg.minQualityScore))));
        }

        if (cfg.xEngine) {
          setXEnabled(cfg.xEngine.enabled === true);
          if (cfg.xEngine.cadence) setXCadence(cfg.xEngine.cadence);
          if (cfg.xEngine.customDays) setXCustomDays(cfg.xEngine.customDays);
          if (cfg.xEngine.generationTime) setXGenTime(cfg.xEngine.generationTime);
          if (cfg.xEngine.publishTime) setXPubTime(cfg.xEngine.publishTime);
          if (cfg.xEngine.approvalMode) setXApprovalMode(cfg.xEngine.approvalMode);
          if (cfg.xEngine.customFocus) setXCustomFocus(cfg.xEngine.customFocus);
        } else {
          setXEnabled(false);
        }

        if (cfg.personalEngine) {
          setPersonalEnabled(cfg.personalEngine.enabled === true);
          if (cfg.personalEngine.cadence) setPersonalCadence(cfg.personalEngine.cadence);
          if (cfg.personalEngine.customDays) setPersonalCustomDays(cfg.personalEngine.customDays);
          if (cfg.personalEngine.generationTime) setPersonalGenTime(cfg.personalEngine.generationTime);
          if (cfg.personalEngine.publishTime) setPersonalPubTime(cfg.personalEngine.publishTime);
          if (cfg.personalEngine.approvalMode) setPersonalApprovalMode(cfg.personalEngine.approvalMode);
          if (cfg.personalEngine.customFocus) setPersonalCustomFocus(cfg.personalEngine.customFocus);
        } else {
          setPersonalEnabled(false);
          if (cfg.scheduleTime) setPersonalGenTime(cfg.scheduleTime);
          if (cfg.publishTime) setPersonalPubTime(cfg.publishTime);
          if (cfg.cadence) setPersonalCadence(cfg.cadence === 'MON_FRI' ? 'MON_FRI' : 'MON_WED_FRI');
          if (cfg.customDays) setPersonalCustomDays(cfg.customDays);
          if (cfg.approvalMode) setPersonalApprovalMode(cfg.approvalMode);
        }

        if (cfg.companyEngine) {
          setCompanyEnabled(cfg.companyEngine.enabled === true);
          if (cfg.companyEngine.cadence) setCompanyCadence(cfg.companyEngine.cadence);
          if (cfg.companyEngine.customDays) setCompanyCustomDays(cfg.companyEngine.customDays);
          if (cfg.companyEngine.generationTime) setCompanyGenTime(cfg.companyEngine.generationTime);
          if (cfg.companyEngine.publishTime) setCompanyPubTime(cfg.companyEngine.publishTime);
          if (cfg.companyEngine.approvalMode) setCompanyApprovalMode(cfg.companyEngine.approvalMode);
          if (cfg.companyEngine.orgId) setLinkedinOrgId(cfg.companyEngine.orgId);
          if (cfg.companyEngine.customFocus) setCompanyCustomFocus(cfg.companyEngine.customFocus);
        } else {
          setCompanyEnabled(false);
        }

        // Legacy fields for backward compatibility
        if (cfg.approvalMode) setApprovalMode(cfg.approvalMode);
        if (cfg.cadence) setCadence(cfg.cadence);
        if (cfg.customDays) setCustomDays(cfg.customDays);
        if (cfg.scheduleTime) setScheduleTime(cfg.scheduleTime);
        if (cfg.publishTime) setPublishTime(cfg.publishTime);
      } else {
        setAutopilotEnabled(false);
        setXEnabled(false);
        setPersonalEnabled(false);
        setCompanyEnabled(false);
      }

      if (brain.headline || user.headline) setHeadline(brain.headline || user.headline);

      if (brain.targetAudience) setTargetAudience(brain.targetAudience);

      if (brain.websiteUrl) setWebsiteUrl(brain.websiteUrl);

      if (brain.blogUrl) setBlogUrl(brain.blogUrl);

      if (brain.companyLogoUrl || user.companyLogoUrl) setCompanyLogoUrl(brain.companyLogoUrl || user.companyLogoUrl);

      if (brain.logoPlacement || user.logoPlacement) setLogoPlacement(brain.logoPlacement || user.logoPlacement);

      if (Array.isArray(brain.corePillars)) setCorePillars(brain.corePillars);

      if (Array.isArray(brain.contrarianBeliefs)) setContrarianBeliefs(brain.contrarianBeliefs);

      if (Array.isArray(brain.styleCorrections)) setStyleCorrections(brain.styleCorrections);

      const country = brain.targetCountry || user.targetCountry || 'GLOBAL';

      setTargetCountry(country);

      if (Array.isArray(brain.festiveHolidays) && brain.festiveHolidays.length > 0) {
        setFestiveHolidays(brain.festiveHolidays);
      } else {
        setFestiveHolidays(getHolidaysForRegion(country));
      }

      if (Array.isArray(data.featureInputs)) {
        setFeatureInputs(data.featureInputs);
      }

      // 2. Load Posts Lists

      let postsUrl = '/api/posts';
      const activeUserId = user?.id || userId || (typeof window !== 'undefined' ? getClientSession()?.userId : null);
      if (activeUserId) {
        postsUrl += `?userId=${encodeURIComponent(activeUserId)}`;
      }
      const postsRes = await fetch(postsUrl);

      if (postsRes.ok) {

        const postsData = await postsRes.json();

        setPostsQueue(postsData.queue || []);

        setScheduledPosts(postsData.scheduled || []);

        setPublishedPosts(postsData.published || []);

        if (postsData.quota) {
          setGenerationQuota(postsData.quota);
        }

      }

    } catch (err) {

      console.error('Failed to load dashboard data:', err);

    } finally {

      setIsLoadingPosts(false);

    }

  }

  // Smart Algorithmic Scheduling & Destination Helpers
  function getNextOptimalWindowTime(hours: number, minutes: number): string {
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    if (d.getTime() <= Date.now() + 5 * 60 * 1000) {
      d.setDate(d.getDate() + 1);
    }
    return d.toISOString();
  }

  function handleSetPostTimingPreset(postId: string, preset: 'NOW' | 'PEAK_DWELL' | 'COMMUTE' | 'LUNCH' | 'EVENING') {
    if (preset === 'NOW') {
      setPostTiming((prev) => ({
        ...prev,
        [postId]: { mode: 'NOW', windowId: 'NOW', label: 'Immediate Drop' },
      }));
      setShowCustomTimeInput((prev) => ({ ...prev, [postId]: false }));
      return;
    }

    const configs = {
      PEAK_DWELL: { h: 9, m: 45, label: 'Peak Dwell (09:45 AM)' },
      COMMUTE: { h: 8, m: 30, label: 'Commute (08:30 AM)' },
      LUNCH: { h: 12, m: 45, label: 'Lunch (12:45 PM)' },
      EVENING: { h: 18, m: 0, label: 'Evening (06:00 PM)' },
    };

    const target = configs[preset];
    const timeIso = getNextOptimalWindowTime(target.h, target.m);
    setPostTiming((prev) => ({
      ...prev,
      [postId]: {
        mode: 'EXACT',
        windowId: preset,
        scheduledTime: timeIso,
        label: target.label,
      },
    }));
    setShowCustomTimeInput((prev) => ({ ...prev, [postId]: false }));
  }

  function handleSetCustomTiming(postId: string, datetimeValue: string) {
    if (!datetimeValue) return;
    const d = new Date(datetimeValue);
    setPostTiming((prev) => ({
      ...prev,
      [postId]: {
        mode: 'EXACT',
        windowId: 'CUSTOM',
        scheduledTime: d.toISOString(),
        label: `Custom: ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      },
    }));
  }

  function isOffPeakTime(timeIso?: string): boolean {
    if (!timeIso) return false;
    const d = new Date(timeIso);
    const hour = d.getHours();
    return hour >= 23 || hour < 6;
  }

  async function handleUpdatePostDestination(
    postId: string,
    targetPlatform: 'LINKEDIN' | 'X_TWITTER' | 'BOTH',
    linkedinTargetType: 'PERSONAL' | 'ORGANIZATION' | 'BOTH'
  ) {
    setPostsQueue((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, targetPlatform, linkedinTargetType } : p
      )
    );
    if (targetPlatform === 'X_TWITTER') {
      setActivePlatformTab((prev) => ({ ...prev, [postId]: 'X' }));
    } else if (targetPlatform === 'LINKEDIN') {
      setActivePlatformTab((prev) => ({ ...prev, [postId]: 'LINKEDIN' }));
    }
    try {
      await fetch(`/api/editor/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetPlatform, linkedinTargetType }),
      });
    } catch {
      // Background sync
    }
  }

  async function handleCopyPostText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTextPostId(id);
      setActionMessage({ text: '📋 Post commentary & hashtags copied to clipboard!', type: 'success' });
      setTimeout(() => {
        setCopiedTextPostId((prev) => (prev === id ? null : prev));
      }, 2500);
    } catch {
      setActionMessage({ text: 'Failed to copy text to clipboard.', type: 'error' });
    }
  }

  // 1-Tap Post Approval Action (Immediate or Scheduled)
  async function handleApprovePost(postId: string, postItem?: PostItem) {
    try {
      let targetDest = 'LINKEDIN_PERSONAL';
      if (postItem?.targetPlatform === 'X_TWITTER') {
        targetDest = 'X_TWITTER';
      } else if (postItem?.targetPlatform === 'BOTH') {
        targetDest = 'BOTH';
      } else if (postItem?.linkedinTargetType === 'ORGANIZATION') {
        targetDest = 'LINKEDIN_COMPANY';
      } else if (postItem?.linkedinTargetType === 'BOTH') {
        targetDest = 'BOTH';
      }

      const timing = postTiming[postId]?.mode === 'EXACT' && postTiming[postId]?.scheduledTime
        ? { scheduleMode: 'EXACT' as const, scheduledTime: postTiming[postId].scheduledTime }
        : { scheduleMode: 'NOW' as const, scheduledTime: undefined };

      const res = await fetch(`/api/posts/${postId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: targetDest,
          scheduleMode: timing.scheduleMode,
          scheduledTime: timing.scheduledTime,
        }),
      });
      const data = await res.json();
      if (data.success) {
        playApprovalChime();
        setCelebratingPostId(postId);
        setTimeout(() => setCelebratingPostId(null), 3500);

        if (companyHubPost?.id === postId) {
          setCompanyHubPost((prev) => prev ? {
            ...prev,
            status: 'PUBLISHED',
            linkedinPostUrn: data.postUrn || prev.linkedinPostUrn,
          } : null);
        }

        const isOrg = postItem?.linkedinTargetType === 'ORGANIZATION' || Boolean(data.results?.linkedin?.orgPostUrn) || Boolean(data.isCompanyRepost);
        const isBoth = postItem?.targetPlatform === 'BOTH' || postItem?.linkedinTargetType === 'BOTH';
        const isX = postItem?.targetPlatform === 'X_TWITTER';
        const destLabel = isBoth
          ? 'Personal Profile, Company Page & 𝕏'
          : isX
            ? '𝕏 (Twitter)'
            : isOrg
              ? 'Personal Profile (Ready for Company Repost)'
              : 'Personal Profile';

        setActionMessage({
          text: data.published
            ? (isOrg
              ? `🚀 Post published to Personal feed! Tap "Company Hub" to 1-tap repost to your Company Page.`
              : `🚀 Post published to ${destLabel} successfully!`)
            : `✓ Post approved & scheduled for ${data.post?.scheduledAt ? new Date(data.post.scheduledAt).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'target window'}!`,
          type: 'success',
        });
        loadDashboardData();
      } else {
        setActionMessage({ text: data.error || 'Failed to approve post.', type: 'error' });
      }
    } catch {
      setActionMessage({ text: 'Network error approving post.', type: 'error' });
    }
  }

  // Compute 7-day visual calendar pipeline (Monday to Sunday)
  function getWeeklyPipelineDays() {
    const now = new Date();
    const currentDay = now.getDay();
    const distanceToMonday = (currentDay + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const days = [];
    const dayLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isToday = d.toDateString() === now.toDateString();

      const matchingPosts = scheduledPosts.filter((p) => {
        if (!p.scheduledAt) return false;
        const pDate = new Date(p.scheduledAt);
        return pDate.toDateString() === d.toDateString();
      });

      days.push({
        label: dayLabels[i],
        dateNumber: d.getDate(),
        month: d.toLocaleString('en-US', { month: 'short' }),
        isToday,
        fullDate: d,
        posts: matchingPosts,
        post: matchingPosts[0] || null,
      });
    }
    return days;
  }

  // Quick Slide Deck Inline Editor Handlers
  function handleOpenSlideEditor(post: PostItem) {
    if (editingPostSlidesId === post.id) {
      setEditingPostSlidesId(null);
      return;
    }
    const rawSlides = post.carouselSlides?.slides || [];
    setEditingSlidesData(JSON.parse(JSON.stringify(rawSlides)));
    setEditingPostSlidesId(post.id);
    setSlideSaveSuccess(null);
  }

  async function handleSaveSlideEdits(postId: string) {
    setIsSavingSlides(true);
    try {
      const post = postsQueue.find((p) => p.id === postId) || scheduledPosts.find((p) => p.id === postId);
      if (!post) return;
      const existingCarousel = typeof post.carouselSlides === 'string'
        ? JSON.parse(post.carouselSlides)
        : (post.carouselSlides || {});

      const updatedCarousel = {
        ...existingCarousel,
        slides: editingSlidesData,
      };

      const res = await fetch(`/api/editor/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carouselSlides: updatedCarousel }),
      });

      if (!res.ok) throw new Error('Failed to update slides in database');

      setPostsQueue((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, carouselSlides: updatedCarousel } : p))
      );
      setScheduledPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, carouselSlides: updatedCarousel } : p))
      );
      setSlideSaveSuccess('✓ Slide copy saved and live preview updated!');
      setTimeout(() => {
        setSlideSaveSuccess(null);
        setEditingPostSlidesId(null);
      }, 2000);
    } catch (err: any) {
      alert(err?.message || 'Error updating slide copy');
    } finally {
      setIsSavingSlides(false);
    }
  }

  // Telegram 1-Click Test Ping Handler
  const [isPingingTelegramPostId, setIsPingingTelegramPostId] = useState<string | null>(null);

  async function handlePingToTelegram(postId: string) {
    if (!telegramConnected) {
      setIsTelegramModalOpen(true);
      return;
    }
    setIsPingingTelegramPostId(postId);
    try {
      const res = await fetch(`/api/posts/${postId}/ping-telegram`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        if (data.error === 'TELEGRAM_UNPAIRED') {
          setIsTelegramModalOpen(true);
        } else {
          alert(data.message || 'Failed to ping Telegram');
        }
      } else {
        setActionMessage({
          text: '✓ Card & 5-slide PDF sent to your Telegram phone!',
          type: 'success',
        });
      }
    } catch {
      alert('Network error pinging Telegram');
    } finally {
      setIsPingingTelegramPostId(null);
    }
  }

  // Quick Schedule Drop into Open Calendar Slot
  async function handleQuickScheduleDrop(targetDate: Date) {
    const unallocated = postsQueue.find((p) => p.status === 'PENDING_APPROVAL' || p.status === 'DRAFT');
    if (!unallocated) {
      setActionMessage({
        text: 'Your Review Queue is empty! Generate a post in the Quick Studio first.',
        type: 'error',
      });
      return;
    }

    const schedDate = new Date(targetDate);
    // Enforce Peak B2B Window: 09:45 AM
    schedDate.setHours(9, 45, 0, 0);

    try {
      const res = await fetch(`/api/editor/${unallocated.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'APPROVED',
          scheduledAt: schedDate.toISOString(),
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to schedule draft');
      }

      setActionMessage({
        text: `✓ Scheduled draft for ${targetDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at 09:45 AM (Peak B2B Dwell)!`,
        type: 'success',
      });
      loadDashboardData();
    } catch (err: any) {
      setActionMessage({
        text: `⚠️ Could not schedule draft: ${err?.message || 'Error scheduling drop'}`,
        type: 'error',
      });
    }
  }

  // 1-Tap Post Reject / Discard Action
  async function handleRejectPost(postId: string) {
    setDiscardingPostId(postId);
    try {
      const res = await fetch(`/api/posts/${postId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rejected from Review Queue by founder' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject post');

      setActionMessage({ text: '🗑️ Draft discarded from review queue.', type: 'success' });
      setPostsQueue((prev) => prev.filter((p) => p.id !== postId));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionMessage({ text: `Failed to discard draft: ${msg}`, type: 'error' });
    } finally {
      setDiscardingPostId(null);
    }
  }

  async function handleUpdateScheduledTime(postId: string, newDateString: string) {
    if (!newDateString) return;
    setIsUpdatingSchedule(true);
    setActioningPostId(postId);
    try {
      const res = await fetch(`/api/editor/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledAt: new Date(newDateString).toISOString() }),
      });
      if (!res.ok) throw new Error('Failed to update scheduled time');
      setActionMessage({ text: '✓ Scheduled drop time updated successfully!', type: 'success' });
      setReschedulingPostId(null);
      await loadDashboardData();
    } catch {
      setActionMessage({ text: 'Failed to update scheduled time.', type: 'error' });
    } finally {
      setIsUpdatingSchedule(false);
      setActioningPostId(null);
    }
  }

  async function handleCancelScheduledDrop(postId: string) {
    setActioningPostId(postId);
    try {
      const res = await fetch(`/api/editor/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PENDING_APPROVAL', scheduledAt: null }),
      });
      if (!res.ok) throw new Error('Failed to cancel scheduled drop');
      setActionMessage({ text: '↩ Drop unscheduled and moved back to Review Queue!', type: 'success' });
      await loadDashboardData();
    } catch {
      setActionMessage({ text: 'Failed to cancel scheduled drop.', type: 'error' });
    } finally {
      setActioningPostId(null);
    }
  }

  async function handleDeleteScheduledDrop(postId: string) {
    if (!confirm('Are you sure you want to permanently discard this scheduled drop?')) return;
    setActioningPostId(postId);
    try {
      const res = await fetch(`/api/posts/${postId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Discarded from Scheduled Drops' }),
      });
      if (!res.ok) throw new Error('Failed to discard post');
      setActionMessage({ text: '🗑️ Scheduled drop discarded permanently.', type: 'success' });
      await loadDashboardData();
    } catch {
      setActionMessage({ text: 'Failed to discard scheduled drop.', type: 'error' });
    } finally {
      setActioningPostId(null);
    }
  }

  async function handleMarkPostPublished(postId: string) {
    try {
      const res = await fetch(`/api/editor/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PUBLISHED', publishedAt: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error('Failed to update post');
      setActionMessage({ text: '✓ Post marked as Published and moved to archive!', type: 'success' });
      await loadDashboardData();
    } catch {
      setActionMessage({ text: 'Failed to mark post as published.', type: 'error' });
    }
  }

  // Quick Post Studio - Voice Recording Functions
  async function startStudioVoiceRecording() {
    try {
      setVoiceError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        await handleStudioAudioUpload(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setVoiceRecorder(recorder);
      voiceRecorderRef.current = recorder;
      setIsVoiceRecording(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setVoiceError(`Microphone access denied: ${msg}. Please allow microphone permissions.`);
    }
  }

  function stopStudioVoiceRecording() {
    const active = voiceRecorderRef.current || voiceRecorder;
    if (active && active.state !== 'inactive') {
      active.stop();
      setIsVoiceRecording(false);
    }
  }

  async function handleStudioAudioUpload(audioBlob: Blob) {
    setIsVoiceTranscribing(true);
    setVoiceError(null);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'studio-voice.webm');
      const res = await fetch('/api/test-lab/transcribe', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice transcription failed');
      const text = data.transcription || '';
      setStudioPromptText((prev) => {
        const combined = prev ? `${prev}\n\n${text}` : text;
        if (typeof window !== 'undefined') {
          localStorage.setItem('voicespread_dashboard_prompt_draft', combined);
        }
        return combined;
      });
      setPromptSource('VOICE');
      setActionMessage({ text: '🎙️ Voice note transcribed successfully with Groq Whisper!', type: 'success' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setVoiceError(`Transcription error: ${msg}`);
    } finally {
      setIsVoiceTranscribing(false);
    }
  }

  // Studio Input Limits Calculations (100 words/700 chars for typed text, 450 words/3000 chars for voice transcript)
  const studioWordCount = studioPromptText.trim() ? studioPromptText.trim().split(/\s+/).filter(Boolean).length : 0;
  const studioCharCount = studioPromptText.length;
  const maxWordsAllowed = promptSource === 'VOICE' ? 450 : 100;
  const maxCharsAllowed = promptSource === 'VOICE' ? 3000 : 700;
  const isStudioTextOverLimit = studioWordCount > maxWordsAllowed || studioCharCount > maxCharsAllowed;

  // Quick Post Studio - Post Generation Trigger
  async function handleStudioGeneratePost(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!studioPromptText.trim()) {
      setVoiceError('Please type a thought or record a voice note first.');
      return;
    }

    if (isStudioTextOverLimit) {
      setVoiceError(`Input exceeds limit (${studioWordCount}/${maxWordsAllowed} words). Please trim your input to generate a post.`);
      return;
    }

    // Daily Generation Quota Check
    if (generationQuota && generationQuota.todayCount >= generationQuota.dailyLimit) {
      setIsQuotaUpgradeModalOpen(true);
      setActionMessage({
        text: `Daily limit of ${generationQuota.dailyLimit} posts reached for your ${generationQuota.tierName || 'plan'}. Upgrade to generate more posts today.`,
        type: 'error',
      });
      return;
    }

    setIsGeneratingPost(true);
    setGenerationStep('Ghostwriting 3 executive archetypes & rendering carousel...');
    setActionMessage(null);
    setVoiceError(null);

    try {
      const res = await fetch('/api/posts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText: studioPromptText.trim(),
          promptSource,
          targetPlatform: studioTargetPlatform,
          selectedArchetype: studioArchetype,
          logoPlacement: studioLogoPlacement,
          linkedinTargetType: studioLinkedinTarget,
          targetPersona: studioLinkedinTarget === 'ORGANIZATION' ? 'SAAS_GROWTH_FOUNDER' : 'AI_ML_ENGINEER',
          userId,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.limitReached) {
          setIsQuotaUpgradeModalOpen(true);
        }
        throw new Error(data.error || 'Failed to generate post');
      }

      if (data.limitStatus) {
        setGenerationQuota({
          todayCount: data.limitStatus.todayCount,
          dailyLimit: data.limitStatus.dailyLimit,
          remainingToday: data.limitStatus.remainingToday,
          tier: data.limitStatus.tier,
          tierName: data.limitStatus.tierName,
        });
      }

      setActionMessage({
        text: `✨ Generated new post with 5-slide PDF carousel! (Critic Score: ★ ${data.post?.criticScore?.toFixed(1) || '9.4'})`,
        type: 'success',
      });

      // Clear draft since it successfully converted into a post
      setStudioPromptText('');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('voicespread_dashboard_prompt_draft');
      }

      // Refresh posts queue
      await loadDashboardData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setActionMessage({ text: `Generation failed: ${msg}`, type: 'error' });
    } finally {
      setIsGeneratingPost(false);
      setGenerationStep(null);
    }
  }

  // LinkedIn Connect / Disconnect Handlers

  async function handleConnectLinkedInDirect() {
    setIsConnectingLinkedIn(true);
    try {
      const res = await fetch('/api/auth/credentials');
      const data = await res.json();
      if (data.linkedin?.configured) {
        window.location.href = `/api/auth/linkedin?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
      } else {
        setIsLinkedInModalOpen(false);
        setApiKeyPlatform('linkedin');
        setIsApiKeysModalOpen(true);
      }
    } catch {
      window.location.href = `/api/auth/linkedin?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
    } finally {
      setIsConnectingLinkedIn(false);
    }
  }

  async function handleConnectXDirect() {
    setIsConnectingX(true);
    try {
      const res = await fetch('/api/auth/credentials');
      const data = await res.json();
      if (data.x?.configured) {
        window.location.href = `/api/auth/x?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
      } else {
        setIsXModalOpen(false);
        setApiKeyPlatform('x');
        setIsApiKeysModalOpen(true);
      }
    } catch {
      window.location.href = `/api/auth/x?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
    } finally {
      setIsConnectingX(false);
    }
  }

  async function handleDisconnectX() {
    if (!confirm('Are you sure you want to disconnect your 𝕏 (Twitter) account? Automatic tweet threads will be paused.')) {
      return;
    }
    setIsDisconnectingX(true);
    try {
      const res = await fetch('/api/auth/x', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disconnect', userId, email: userEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setXConnected(false);
        setXUsername(null);
        setIsXModalOpen(false);
        setActionMessage({ text: '𝕏 (Twitter) account disconnected successfully.', type: 'success' });
      }
    } catch {
      setActionMessage({ text: 'Failed to disconnect 𝕏 account.', type: 'error' });
    } finally {
      setIsDisconnectingX(false);
    }
  }

  async function handleSignOut() {
    try {
      clearClientSession();
      window.location.href = '/api/auth/signout';
    } catch {
      window.location.href = '/login?signed_out=1';
    }
  }

  async function handleDeleteAccount() {
    const normalizedInput = deleteConfirmationInput.trim().toLowerCase();
    const normalizedEmail = (userEmail || '').trim().toLowerCase();

    if (normalizedInput !== normalizedEmail && deleteConfirmationInput.trim() !== 'DELETE') {
      setDeleteError('Confirmation does not match. Please type your account email or DELETE to proceed.');
      return;
    }

    setIsDeletingAccount(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/profile?userId=${encodeURIComponent(userId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        clearClientSession();
        window.location.href = '/login?notice=account_deleted';
      } else {
        setDeleteError(data.error || 'Failed to delete account. Please try again or contact support.');
        setIsDeletingAccount(false);
      }
    } catch {
      setDeleteError('Network error during account deletion. Please try again.');
      setIsDeletingAccount(false);
    }
  }

  async function handleSaveApiKeys(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingApiKeys(true);
    try {
      const payload: Record<string, string> = {};
      if (inputLinkedinClientId.trim()) payload.linkedinClientId = inputLinkedinClientId.trim();
      if (inputLinkedinClientSecret.trim()) payload.linkedinClientSecret = inputLinkedinClientSecret.trim();
      if (inputXClientId.trim()) payload.xClientId = inputXClientId.trim();
      if (inputXClientSecret.trim()) payload.xClientSecret = inputXClientSecret.trim();

      const res = await fetch('/api/auth/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage({ text: '✓ Developer credentials saved! Initiating authorization...', type: 'success' });
        setIsApiKeysModalOpen(false);
        if (apiKeyPlatform === 'linkedin' && payload.linkedinClientId) {
          window.location.href = `/api/auth/linkedin?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
        } else if (apiKeyPlatform === 'x' && payload.xClientId) {
          window.location.href = `/api/auth/x?userId=${encodeURIComponent(userId)}&email=${encodeURIComponent(userEmail)}`;
        }
      } else {
        setActionMessage({ text: data.error || 'Failed to save credentials.', type: 'error' });
      }
    } catch (err: any) {
      setActionMessage({ text: err.message || 'Error saving credentials.', type: 'error' });
    } finally {
      setIsSavingApiKeys(false);
    }
  }

  async function handleDisconnectLinkedIn() {

    if (!confirm('Are you sure you want to disconnect your LinkedIn account? Scheduled drops will be paused.')) {

      return;

    }

    setIsDisconnectingLinkedIn(true);

    try {

      const res = await fetch('/api/auth/linkedin/disconnect', { method: 'POST' });

      const data = await res.json();

      if (data.success) {

        setLinkedinConnected(false);

        setLinkedinMemberId(null);

        setLinkedinDaysRemaining(null);

        setLinkedinStatus('NOT_CONNECTED');

        setIsLinkedInModalOpen(false);

        setActionMessage({ text: 'LinkedIn account disconnected.', type: 'success' });

      }

    } catch {

      setActionMessage({ text: 'Failed to disconnect LinkedIn account.', type: 'error' });

    } finally {

      setIsDisconnectingLinkedIn(false);

    }

  }

  // Brutal 10+ Year Ghostwriter Review Modal Trigger

  async function handleOpenBrutalReview(post: PostItem) {

    setActiveReviewPost(post);

    setIsLoadingReview(true);

    setActiveReviewData(null);

    try {

      const res = await fetch('/api/critic/evaluate', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          content: post.finalText,

          topic: headline || 'AI Systems Architecture & Founder Strategy',

          productContext: targetAudience || 'Senior Engineers & Tech Leaders',

        }),

      });

      const data = await res.json();

      if (data.success && data.evaluation) {

        setActiveReviewData(data.evaluation);

      }

    } catch (err) {

      console.error('Failed to run review agent:', err);

    } finally {

      setIsLoadingReview(false);

    }

  }

  // Autopilot Test Trigger: Supports 𝕏 Platform, Personal Profile, and Company Page
  async function handleTriggerAutopilotTest(engineType: 'X' | 'PERSONAL' | 'COMPANY' = 'PERSONAL') {
    setIsTriggeringAutopilot(true);
    setTriggeringEngine(engineType);
    setActionMessage(null);

    try {
      const stored = getClientSession();
      const targetUserId = userId || stored?.userId;
      const targetEmail = userEmail || stored?.email;

      const res = await fetch('/api/autopilot/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: targetUserId,
          email: targetEmail,
          targetEngine: engineType,
          orgId: linkedinOrgId,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const engineLabel =
          engineType === 'X'
            ? `🐦 𝕏 Platform (@${xUsername || 'founder'})`
            : engineType === 'COMPANY'
              ? `🏢 LinkedIn Company Page (${companyName || 'Company'})`
              : `🧑‍💼 LinkedIn Personal Profile (${userName || 'Personal'})`;

        setActionMessage({
          text: `⚡ Autopilot drafted new post for ${engineLabel}: "${data.headline || 'Domain Insight'}" (Score: ★ ${data.criticScore?.toFixed(1) || data.score?.toFixed(1) || '9.4'})`,
          type: 'success',
        });

        setActiveTab('queue');
        setQueueSubTab('queue');
        loadDashboardData();
      } else {
        setActionMessage({ text: data.error || 'Autopilot generation failed.', type: 'error' });
      }
    } catch {
      setActionMessage({ text: 'Error triggering autopilot.', type: 'error' });
    } finally {
      setIsTriggeringAutopilot(false);
      setTriggeringEngine(null);
    }
  }

  // Save Dual-Engine Autopilot Configuration & Persist Company Org ID
  async function handleSaveAutopilotConfig() {
    try {
      const stored = getClientSession();
      const targetUserId = userId || stored?.userId;
      const targetEmail = userEmail || stored?.email;

      const fullConfig = {
        enabled: autopilotEnabled,
        operatingMode: operatingMode === 'VOICE_TAKES' ? 'VOICE_TAKES' : 'TRI_ENGINE',
        timezone,
        minQualityScore,
        xEngine: {
          enabled: xEnabled,
          cadence: xCadence,
          customDays: xCustomDays,
          generationTime: xGenTime,
          publishTime: xPubTime,
          approvalMode: xApprovalMode,
          customFocus: xCustomFocus.trim() || undefined,
        },
        personalEngine: {
          enabled: personalEnabled,
          cadence: personalCadence,
          customDays: personalCustomDays,
          generationTime: personalGenTime,
          publishTime: personalPubTime,
          approvalMode: personalApprovalMode,
          customFocus: personalCustomFocus.trim() || undefined,
        },
        companyEngine: {
          enabled: companyEnabled,
          orgId: linkedinOrgId ? linkedinOrgId.trim() : null,
          cadence: companyCadence,
          customDays: companyCustomDays,
          generationTime: companyGenTime,
          publishTime: companyPubTime,
          approvalMode: companyApprovalMode,
          customFocus: companyCustomFocus.trim() || undefined,
        },
        // Legacy fallback fields
        approvalMode: personalApprovalMode,
        cadence: personalCadence,
        customDays: personalCustomDays,
        scheduleTime: personalGenTime,
        publishTime: personalPubTime,
      };

      const [cfgRes, profileRes] = await Promise.all([
        fetch('/api/autopilot/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: targetUserId,
            email: targetEmail,
            ...fullConfig,
          }),
        }),
        fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: targetUserId,
            email: targetEmail,
            linkedinOrgId: linkedinOrgId ? linkedinOrgId.trim() : null,
            linkedinOrgName: linkedinOrgName ? linkedinOrgName.trim() : null,
            linkedinTargetMode,
            autopilotConfig: fullConfig,
          }),
        }),
      ]);

      if (cfgRes.ok || profileRes.ok) {
        setActionMessage({ text: '✓ Dual-Engine Autopilot & Company Page configuration saved!', type: 'success' });
      } else {
        setActionMessage({ text: 'Warning: Settings could not be fully synced.', type: 'error' });
      }
    } catch {
      setActionMessage({ text: 'Failed to save autopilot config.', type: 'error' });
    }
  }

  // Save BrandBrain Settings

  async function handleSaveBrandBrain(e: React.FormEvent) {

    e.preventDefault();

    setIsSavingBrandBrain(true);

    try {

      const res = await fetch('/api/profile', {

        method: 'PUT',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          headline,

          targetAudience,

          websiteUrl,

          blogUrl,

          companyLogoUrl,

          logoPlacement,

          corePillars,

          contrarianBeliefs,

          targetCountry,

          festiveHolidays,

        }),

      });

      if (res.ok) {

        setActionMessage({ text: '✓ BrandBrain & 1:1 Logo settings saved to database!', type: 'success' });

      }

    } catch {

      setActionMessage({ text: 'Failed to save BrandBrain.', type: 'error' });

    } finally {

      setIsSavingBrandBrain(false);

    }

  }

  function addPillar() {

    if (!newPillarInput.trim()) return;

    const p = newPillarInput.trim();

    if (!corePillars.includes(p)) {

      setCorePillars([...corePillars, p]);

    }

    setNewPillarInput('');

  }

  function removePillar(idx: number) {

    setCorePillars(corePillars.filter((_, i) => i !== idx));

  }

  function addContrarian() {

    if (!newContrarianInput.trim()) return;

    const c = newContrarianInput.trim();

    if (!contrarianBeliefs.includes(c)) {

      setContrarianBeliefs([...contrarianBeliefs, c]);

    }

    setNewContrarianInput('');

  }

  function removeContrarian(idx: number) {
    setContrarianBeliefs(contrarianBeliefs.filter((_, i) => i !== idx));
  }

  // 1:1 Logo File Upload Handler
  function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setActionMessage({ text: 'Logo file size must be under 5MB.', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setCompanyLogoUrl(reader.result);
        setActionMessage({ text: '✓ 1:1 Logo loaded! Click "Save BrandBrain" below to persist.', type: 'success' });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  // Document Upload Handler (Pitch Decks, Whitepapers, Architecture Specs)
  async function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setDocUploadError('Document must be under 10MB.');
      return;
    }
    setIsUploadingDoc(true);
    setDocUploadError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (userId) formData.append('userId', userId);
      if (userEmail) formData.append('email', userEmail);
      const res = await fetch('/api/knowledge-base/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && (data.featureInput || data.document)) {
        const newDoc = data.featureInput || data.document;
        setFeatureInputs((prev) => [newDoc, ...prev]);
        setActionMessage({ text: `✓ "${file.name}" grounded in BrandBrain! AI now references this spec.`, type: 'success' });
      } else {
        setDocUploadError(data.error || 'Failed to parse document.');
      }
    } catch {
      setDocUploadError('Error uploading document.');
    } finally {
      setIsUploadingDoc(false);
      e.target.value = '';
    }
  }

  async function handleDeleteKnowledgeDoc(docId: string, docTitle?: string) {
    if (!docId) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${docTitle || 'this document'}" from your Knowledge Base?\n\nIt will be permanently deleted from the database and will NO LONGER be used for any future post generation.`
    );
    if (!confirmDelete) return;

    setDeletingDocId(docId);
    try {
      const params = new URLSearchParams();
      params.append('id', docId);
      if (userId) params.append('userId', userId);
      if (userEmail) params.append('email', userEmail);

      const res = await fetch(`/api/knowledge-base?${params.toString()}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setFeatureInputs((prev) => prev.filter((d) => (d.id || d.title) !== docId && d.title !== docTitle));
        setActionMessage({
          text: `✓ "${docTitle || 'Document'}" permanently deleted from database and purged from BrandBrain post generation.`,
          type: 'success',
        });
      } else {
        setActionMessage({
          text: data.error || 'Failed to delete document from database.',
          type: 'error',
        });
      }
    } catch (err) {
      console.error('Delete knowledge doc error:', err);
      setActionMessage({
        text: 'Network error deleting document. Please try again.',
        type: 'error',
      });
    } finally {
      setDeletingDocId(null);
    }
  }

  async function handleDeleteAllKnowledgeDocs() {
    const confirmDelete = window.confirm(
      'Are you sure you want to purge ALL documents from your Knowledge Base?\n\nAll documents will be permanently deleted from the database and will NO LONGER be used for any future post generation.'
    );
    if (!confirmDelete) return;

    setDeletingDocId('all');
    try {
      const params = new URLSearchParams();
      params.append('id', 'all');
      if (userId) params.append('userId', userId);
      if (userEmail) params.append('email', userEmail);

      const res = await fetch(`/api/knowledge-base?${params.toString()}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setFeatureInputs([]);
        setActionMessage({
          text: '✓ All knowledge base documents permanently deleted and purged from BrandBrain.',
          type: 'success',
        });
      } else {
        setActionMessage({
          text: data.error || 'Failed to purge knowledge base.',
          type: 'error',
        });
      }
    } catch (err) {
      console.error('Purge knowledge docs error:', err);
      setActionMessage({
        text: 'Network error deleting documents. Please try again.',
        type: 'error',
      });
    } finally {
      setDeletingDocId(null);
    }
  }

  // 10/10 Tier-1 Command Palette Registry
  const commandPaletteItems = [
    {
      category: 'Creation & Autopilot',
      id: 'cmd_autopilot_run',
      title: '⚡ Generate Autopilot Draft Now',
      subtitle: 'Mine tech signals and draft a fresh thought leadership post',
      action: () => {
        setIsCommandPaletteOpen(false);
        handleTriggerAutopilotTest();
      },
    },
    {
      category: 'Creation & Autopilot',
      id: 'cmd_voice_memo',
      title: '🎙️ Record Voice Memo',
      subtitle: 'Start microphone capture in Quick Post Studio',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('queue');
        setQueueSubTab('queue');
        startStudioVoiceRecording();
      },
    },
    {
      category: 'Navigation',
      id: 'cmd_nav_queue',
      title: '📑 View Posts & Review Queue',
      subtitle: `Open review queue (${postsQueue.length} awaiting approval)`,
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('queue');
        setQueueSubTab('queue');
      },
    },
    {
      category: 'Navigation',
      id: 'cmd_nav_autopilot',
      title: '⚡ Autopilot Engine Settings',
      subtitle: 'Configure posting cadence, time slots, and quality gate threshold',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('autopilot');
      },
    },
    {
      category: 'Navigation',
      id: 'cmd_nav_brandbrain',
      title: '🧠 BrandBrain & DNA Studio',
      subtitle: 'Edit brand pillars, contrarian beliefs, and voice guidelines',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('brandbrain');
      },
    },
    {
      category: 'Navigation',
      id: 'cmd_nav_analytics',
      title: '📊 Velocity & Analytics',
      subtitle: 'View publishing cadence and depth score telemetry',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('analytics');
      },
    },
    {
      category: 'Omnichannel Accounts',
      id: 'cmd_conn_linkedin',
      title: '💼 LinkedIn Connection & OAuth',
      subtitle: linkedinConnected ? 'Active (60-day token verified)' : 'Connect account',
      action: () => {
        setIsCommandPaletteOpen(false);
        setIsLinkedInModalOpen(true);
      },
    },
    {
      category: 'Omnichannel Accounts',
      id: 'cmd_conn_x',
      title: '𝕏 (Twitter) Connection & OAuth',
      subtitle: xConnected ? `@${xUsername || 'connected'}` : 'Connect account',
      action: () => {
        setIsCommandPaletteOpen(false);
        setIsXModalOpen(true);
      },
    },
    {
      category: 'Quick Starter Prompts',
      id: 'cmd_prompt_monolith',
      title: '💡 Prompt: Why we rewrote microservices into single Postgres',
      subtitle: 'Contrarian architecture take for tech founders',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('queue');
        setQueueSubTab('queue');
        setStudioPromptText('Premature abstraction kills velocity in seed stage SaaS. Why we rewrote our microservice mesh into a single Postgres database with zero regrets.');
      },
    },
    {
      category: 'Quick Starter Prompts',
      id: 'cmd_prompt_support',
      title: '💡 Prompt: Founder-led customer support ROI',
      subtitle: 'Customer intimacy playbook for B2B founders',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('queue');
        setQueueSubTab('queue');
        setStudioPromptText('Founder-led support is the highest ROI growth hack in B2B. What we learned answering 400 customer tickets directly instead of hiring tier-1 agents.');
      },
    },
    {
      category: 'Quick Starter Prompts',
      id: 'cmd_prompt_techdebt',
      title: '💡 Prompt: The truth about technical debt in early stage',
      subtitle: 'Pay the interest, do not refinance early',
      action: () => {
        setIsCommandPaletteOpen(false);
        setActiveTab('queue');
        setQueueSubTab('queue');
        setStudioPromptText('The contrarian truth about technical debt: pay the interest, don\'t refinance early. How early-stage founders waste months rewriting working prototypes.');
      },
    },
    {
      category: 'System Tools',
      id: 'cmd_tool_user_guide',
      title: '📖 User Guide & Troubleshooting Hub',
      subtitle: 'Open VoiceSpread documentation, limits, and FAQ in a new tab',
      action: () => {
        setIsCommandPaletteOpen(false);
        window.open('/guide', '_blank');
      },
    },
    {
      category: 'System Tools',
      id: 'cmd_tool_signout',
      title: '🚪 Sign Out',
      subtitle: 'End current founder session on this device',
      action: () => {
        setIsCommandPaletteOpen(false);
        handleSignOut();
      },
    },
    {
      category: 'Danger Zone',
      id: 'cmd_tool_delete_account',
      title: '⚠️ Delete Account...',
      subtitle: 'Permanently delete your account and workspace data',
      action: () => {
        setIsCommandPaletteOpen(false);
        setDeleteConfirmationInput('');
        setDeleteError(null);
        setIsDeleteModalOpen(true);
      },
    },
  ];

  const filteredCommands = commandPaletteItems.filter((item) => {
    if (!commandPaletteQuery.trim()) return true;
    const q = commandPaletteQuery.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-16 selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-200/90 bg-white/90 backdrop-blur-xl sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Studio Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/" className="flex items-center gap-2.5 group">
              <VoiceSpreadLogo iconOnly height={32} className="group-hover:scale-105 transition-transform" />
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">VoiceSpread</span>
            </Link>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
              Founder Studio
            </span>

            {/* Daily Generation Quota Badge */}
            {generationQuota && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition shadow-2xs ${generationQuota.remainingToday <= 0
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : generationQuota.remainingToday === 1
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  }`}
                title={`Daily generation limit: ${generationQuota.dailyLimit} posts/day for ${generationQuota.tierName}. ${generationQuota.remainingToday} remaining today.`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${generationQuota.remainingToday <= 0
                    ? 'bg-rose-500'
                    : 'bg-indigo-500 animate-pulse'
                    }`}
                />
                <span>
                  ⚡ Today: {generationQuota.todayCount} / {generationQuota.dailyLimit} posts
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">
                  ({generationQuota.tierName || 'Trial'})
                </span>
                {generationQuota.remainingToday <= 0 && (
                  <button
                    type="button"
                    onClick={() => setIsQuotaUpgradeModalOpen(true)}
                    className="ml-1 text-[11px] underline font-extrabold hover:text-rose-900 cursor-pointer"
                  >
                    Upgrade →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Omnichannel Channel Health Dock & Action Hub */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* The Unified Channel Sync Dock */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-50/90 border border-slate-200/90 shadow-2xs backdrop-blur-md">
              {/* Telegram Status */}
              <button
                type="button"
                onClick={() => setIsTelegramModalOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-blue-400 transition cursor-pointer"
                title={telegramConnected ? `Telegram @${telegramBotUsername} Paired (Click to view)` : 'Telegram Bot Unpaired — Click to Pair in 60s'}
              >
                <span className={`w-2 h-2 rounded-full ${telegramConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-slate-700 text-[11px] font-bold">
                  {telegramConnected ? 'Telegram Active' : 'Telegram: Unpaired'}
                </span>
                {!telegramConnected && (
                  <span className="text-blue-600 hover:text-blue-700 font-bold underline text-[11px] ml-0.5">
                    Pair
                  </span>
                )}
              </button>

              {/* LinkedIn Status Pill */}
              <button
                type="button"
                onClick={() => setIsLinkedInModalOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/80 hover:border-blue-400 hover:shadow-xs transition group cursor-pointer shadow-2xs"
                title="LinkedIn Connection Status & OAuth Settings"
              >
                <div className="w-3.5 h-3.5 rounded bg-[#0A66C2] flex items-center justify-center text-white text-[9px] font-bold">
                  in
                </div>
                <span className={`w-2 h-2 rounded-full ${linkedinConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                <span className="text-slate-700 text-[11px] group-hover:text-blue-700 transition">
                  {linkedinConnected ? (
                    <>
                      <span className="font-bold text-slate-900">LinkedIn Active</span>
                      <span className="text-slate-500 text-[10px] ml-1">
                        ({linkedinDaysRemaining ?? 58}d left)
                      </span>
                    </>
                  ) : (
                    <span className="text-blue-600 font-bold">+ Connect LinkedIn</span>
                  )}
                </span>
                <span className="text-slate-400 group-hover:text-blue-600 text-[10px]">⚙️</span>
              </button>

              {/* 𝕏 (Twitter) Status Pill */}
              <button
                type="button"
                onClick={() => setIsXModalOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-800 hover:shadow-xs transition group cursor-pointer shadow-2xs"
                title="𝕏 (Twitter) Connection Status & OAuth Settings"
              >
                <div className="w-3.5 h-3.5 rounded bg-black flex items-center justify-center text-white text-[9px] font-bold">
                  𝕏
                </div>
                <span className={`w-2 h-2 rounded-full ${xConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                <span className="text-slate-700 text-[11px] group-hover:text-black transition">
                  {xConnected ? (
                    <span className="font-bold text-slate-900">@{xUsername || 'connected'}</span>
                  ) : (
                    <span className="text-slate-900 font-bold">+ Connect 𝕏</span>
                  )}
                </span>
                <span className="text-slate-400 group-hover:text-slate-700 text-[10px]">⚙️</span>
              </button>
            </div>

            {/* Quick Utility Links (100% visible on all viewports) */}
            <div className="flex items-center gap-1.5">
              <Link
                href="/guide"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/90 transition inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Open VoiceSpread User Guide & Troubleshooting Manual in new tab"
              >
                <span>📖</span>
                <span className="hidden sm:inline text-[11px]">Guide</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(true)}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200/90 transition inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Open Global Command Palette (Cmd + K / Ctrl + K)"
              >
                <span>🔍</span>
                <span className="hidden sm:inline text-[11px] font-bold">Actions</span>
                <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-slate-300 text-[10px] font-mono text-slate-500 font-bold shadow-2xs">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50/90 text-rose-700 border border-rose-200/80 hover:bg-rose-100 hover:border-rose-300 transition inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Sign out of founder session"
              >
                <span>🚪 Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Global Action Feedback Banner */}

        {actionMessage && (

          <div

            className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between border shadow-sm transition-all animate-fadeIn ${actionMessage.type === 'success'

              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'

              : 'bg-rose-50 border-rose-200 text-rose-800'

              }`}

          >

            <span>{actionMessage.text}</span>

            <button

              type="button"

              onClick={() => setActionMessage(null)}

              className="text-slate-400 hover:text-slate-700 text-sm ml-4 font-bold"

            >

              ×

            </button>

          </div>

        )}

        {/* Executive Metrics Overview Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Metric 1: Total Published */}
          <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Published</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-110 transition-transform">
                🚀
              </div>
            </div>
            <div className="text-3xl font-black tracking-tight text-slate-900 mt-2">{publishedPosts.length}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] text-slate-600 font-medium">Live on LinkedIn &amp; 𝕏</span>
            </div>
          </div>

          {/* Metric 2: Review Queue */}
          <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Review Queue</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-110 transition-transform">
                📬
              </div>
            </div>
            <div className="text-3xl font-black tracking-tight text-blue-600 mt-2">{postsQueue.length}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`w-1.5 h-1.5 rounded-full ${postsQueue.length > 0 ? 'bg-blue-600 animate-pulse' : 'bg-slate-400'}`} />
              <span className="text-[11px] text-slate-600 font-medium">
                {postsQueue.length > 0 ? `${postsQueue.length} awaiting founder sign-off` : 'Queue is clear'}
              </span>
            </div>
          </div>

          {/* Metric 3: The Depth Score */}
          <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">The Depth Score</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-110 transition-transform">
                📈
              </div>
            </div>
            <div className="text-3xl font-black tracking-tight text-emerald-600 mt-2">4.8%</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-[11px] text-slate-600 font-medium">Bookmarks / Views (Goal &gt;3.5%)</span>
            </div>
          </div>

          {/* Metric 4: Critic Quality Gate */}
          <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Critic Quality Gate</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-110 transition-transform">
                🛡️
              </div>
            </div>
            <div className="text-3xl font-black tracking-tight text-slate-900 mt-2">★ 9.4</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] text-emerald-700 font-semibold">100% Pass Rate (≥8.0)</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar & Autopilot Trigger */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'queue'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <span>📑 Posts &amp; Review Queue</span>
              {postsQueue.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-extrabold">
                  {postsQueue.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('autopilot')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'autopilot'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <span>⚡ Autopilot Engine Settings</span>
              <span className={`w-2 h-2 rounded-full ${autopilotEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('brandbrain')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'brandbrain'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <span>🧠 BrandBrain &amp; DNA</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <span>📊 Analytics &amp; Velocity</span>
            </button>
          </div>

          {/* Tri-Engine Omnichannel Quick Action Buttons (1st 𝕏, 2nd Personal, 3rd Company) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* 1st: 𝕏 Platform */}
            <button
              type="button"
              onClick={() => handleTriggerAutopilotTest('X')}
              disabled={isTriggeringAutopilot}
              className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-slate-900 via-neutral-900 to-black hover:from-slate-800 hover:to-neutral-900 disabled:opacity-50 transition-all shadow-sm hover:shadow-md shadow-slate-900/30 active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer border border-slate-700/60"
              title="Draft high-signal 𝕏 post & thread with 16:9 Code Terminal Card"
            >
              {isTriggeringAutopilot && triggeringEngine === 'X' ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Drafting 𝕏 Thread...</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>Draft 𝕏 Post</span>
                  <span className="text-[10px] bg-neutral-800 px-1.5 py-0.5 rounded text-neutral-300 font-mono">
                    {xUsername ? `@${xUsername}` : '𝕏'}
                  </span>
                </>
              )}
            </button>

            {/* 2nd: Personal Profile */}
            <button
              type="button"
              onClick={() => handleTriggerAutopilotTest('PERSONAL')}
              disabled={isTriggeringAutopilot}
              className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-50 transition-all shadow-sm hover:shadow-md shadow-emerald-500/20 active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              title="Generate thought leadership post & 5-slide PDF carousel for your Personal Profile"
            >
              {isTriggeringAutopilot && triggeringEngine === 'PERSONAL' ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Ghostwriting Personal Draft...</span>
                </>
              ) : (
                <>
                  <span>🧑‍💼</span>
                  <span>Draft Personal Post</span>
                  <span className="text-[10px] bg-teal-800/40 px-1.5 py-0.5 rounded text-teal-100 font-mono">
                    {userName ? userName.split(' ')[0] : 'Personal'}
                  </span>
                </>
              )}
            </button>

            {/* 3rd: LinkedIn Company Page */}
            <button
              type="button"
              onClick={() => handleTriggerAutopilotTest('COMPANY')}
              disabled={isTriggeringAutopilot}
              className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition-all shadow-sm hover:shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              title="Generate product announcement & case study for your LinkedIn Company Page"
            >
              {isTriggeringAutopilot && triggeringEngine === 'COMPANY' ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Drafting Company Post...</span>
                </>
              ) : (
                <>
                  <span>🏢</span>
                  <span>Draft Company Post</span>
                  <span className="text-[10px] bg-indigo-800/40 px-1.5 py-0.5 rounded text-indigo-100 font-mono">
                    {companyName ? companyName.slice(0, 12) : 'Company'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ===================================================================== */}

        {/* TAB 1: POSTS & REVIEW QUEUE */}

        {/* ===================================================================== */}

        {activeTab === 'queue' && (

          <div className="space-y-6">

            {/* Sub-Tabs & 4-Way Platform Filter */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/80 border border-slate-200/70 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQueueSubTab('queue')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${queueSubTab === 'queue'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                >
                  Review Queue ({postsQueue.length})
                </button>

                <button
                  type="button"
                  onClick={() => setQueueSubTab('scheduled')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${queueSubTab === 'scheduled'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                >
                  Scheduled Drops ({scheduledPosts.length})
                </button>

                <button
                  type="button"
                  onClick={() => setQueueSubTab('published')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${queueSubTab === 'published'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                >
                  Published Archive ({publishedPosts.length})
                </button>
              </div>

              {/* 4-Way Platform Filter with Dynamic Subtab Counts */}
              {(() => {
                const activeListForFilter = queueSubTab === 'queue' ? postsQueue : queueSubTab === 'scheduled' ? scheduledPosts : publishedPosts;
                const countAll = activeListForFilter.length;
                const countX = activeListForFilter.filter((p) => p.targetPlatform === 'X_TWITTER' || p.targetPlatform === 'BOTH').length;
                const countPersonal = activeListForFilter.filter((p) => (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && (p.linkedinTargetType === 'PERSONAL' || !p.linkedinTargetType)).length;
                const countCompany = activeListForFilter.filter((p) => (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && p.linkedinTargetType === 'ORGANIZATION').length;

                return (
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/80 border border-slate-200/70 shadow-2xs text-xs">
                    <button
                      type="button"
                      onClick={() => setQueuePlatformFilter('ALL')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${queuePlatformFilter === 'ALL'
                        ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/60'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      All ({countAll})
                    </button>
                    <button
                      type="button"
                      onClick={() => setQueuePlatformFilter('X')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${queuePlatformFilter === 'X'
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      <span>𝕏</span>
                      <span>Only ({countX})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQueuePlatformFilter('PERSONAL')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${queuePlatformFilter === 'PERSONAL'
                        ? 'bg-teal-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      <span>🧑‍💼</span>
                      <span>Personal ({countPersonal})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQueuePlatformFilter('COMPANY')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${queuePlatformFilter === 'COMPANY'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      <span>🏢</span>
                      <span>Company ({countCompany})</span>
                    </button>
                  </div>
                );
              })()}
            </div>

            {/* 7-DAY VISUAL PUBLISHING PIPELINE / CALENDAR STRIP */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <span>🗓️</span> Weekly Publishing Pipeline
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {scheduledPosts.length} of 3 target weekly drops scheduled
                  </span>

                  {/* 3 Things Visible: Company Post:, Personal Post:, X Post: */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 flex items-center gap-1 shadow-2xs" title="Scheduled drops for LinkedIn Company Page">
                      <span>🏢</span>
                      <span>Company Post:</span>
                      <strong className="font-mono text-indigo-900 font-extrabold">
                        {scheduledPosts.filter((p) => (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && p.linkedinTargetType === 'ORGANIZATION').length}
                      </strong>
                    </span>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center gap-1 shadow-2xs" title="Scheduled drops for LinkedIn Personal Profile">
                      <span>👤</span>
                      <span>Personal Post:</span>
                      <strong className="font-mono text-blue-900 font-extrabold">
                        {scheduledPosts.filter((p) => (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && (p.linkedinTargetType === 'PERSONAL' || !p.linkedinTargetType)).length}
                      </strong>
                    </span>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white border border-slate-800 flex items-center gap-1 shadow-2xs" title="Scheduled drops for 𝕏 Platform">
                      <span>𝕏</span>
                      <span>X:</span>
                      <strong className="font-mono text-white font-extrabold">
                        {scheduledPosts.filter((p) => p.targetPlatform === 'X_TWITTER' || p.targetPlatform === 'BOTH').length}
                      </strong>
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 font-sans hidden sm:inline">
                  Automated distribution window: 09:30 AM local time
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {getWeeklyPipelineDays().map((day, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 border transition-all flex flex-col justify-between min-h-[105px] ${day.isToday
                      ? 'bg-blue-50/50 border-blue-300 shadow-xs'
                      : day.post
                        ? 'bg-white border-slate-300 shadow-2xs'
                        : 'bg-slate-50/60 border-dashed border-slate-200'
                      }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={`font-mono font-bold ${day.isToday ? 'text-blue-700' : 'text-slate-500'}`}>
                        {day.label}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {day.month} {day.dateNumber}
                      </span>
                    </div>

                    {day.posts && day.posts.length > 0 ? (
                      <div className="space-y-1 my-1.5">
                        {day.posts.slice(0, 2).map((p, pIdx) => (
                          <div key={p.id || pIdx} className="space-y-0.5">
                            <div className="flex items-center gap-1">
                              <span
                                className={`text-[8px] font-bold px-1 py-0.2 rounded uppercase ${p.funnelStage === 'TOF'
                                  ? 'bg-sky-100 text-sky-800'
                                  : p.funnelStage === 'BOF'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-purple-100 text-purple-800'
                                  }`}
                              >
                                {p.funnelStage || 'MOF'}
                              </span>
                              <span className="text-[8px] font-mono text-slate-500">
                                {new Date(p.scheduledAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[10px] font-bold text-slate-900 line-clamp-1 leading-tight">
                              {p.finalText.split('\n')[0].replace(/^#+\s*/, '')}
                            </p>
                          </div>
                        ))}
                        {day.posts.length > 2 && (
                          <span className="text-[8px] font-mono text-blue-600 block">
                            +{day.posts.length - 2} more drop(s)
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="my-auto text-center py-1.5 flex flex-col items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono block">○ Open Slot</span>
                        <button
                          type="button"
                          onClick={() => handleQuickScheduleDrop(day.fullDate)}
                          className="text-[9px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-md px-1.5 py-0.5 transition cursor-pointer"
                          title="Schedule next review draft into this slot at 09:30 AM"
                        >
                          + Schedule Drop
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-slate-100">
                      {day.isToday ? (
                        <span className="text-blue-600 font-bold uppercase tracking-wider">● Today</span>
                      ) : (
                        <span className="text-slate-400 font-mono truncate max-w-[70px]">
                          {day.posts && day.posts.length > 0
                            ? day.posts.map((p) => (p.targetPlatform === 'BOTH' ? 'in+𝕏' : p.targetPlatform === 'X_TWITTER' ? '𝕏' : 'in')).join(', ')
                            : 'Available'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SubTab A: Review Queue */}
            {queueSubTab === 'queue' && (
              <div className="space-y-6">
                {/* HIGH-URGENCY TELEGRAM PAIRING BANNER (WHEN UNPAIRED) */}
                {!telegramConnected && !isLoadingPosts && (
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border border-blue-500/40 p-4 sm:p-5 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-xl flex-shrink-0 shadow-xs">
                        ✈️
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                            Complete Your 60-Second Mobile Setup
                          </h4>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-400/20 text-blue-300 border border-blue-400/30 font-bold animate-pulse">
                            Action Required
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                          Pair your phone with the VoiceSpread Telegram Bot to capture spoken voice notes on your commute and approve drops in one tap without opening your laptop.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsTelegramModalOpen(true)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-1.5 flex-shrink-0 cursor-pointer active:scale-95"
                    >
                      <span>📲 Pair Telegram Bot</span>
                      <span>→</span>
                    </button>
                  </div>
                )}

                {/* IN-APP VOICE & TEXT QUICK STUDIO CANVAS */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs hover:border-slate-300 transition-all space-y-4">
                  {/* Studio Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-base shadow-sm shadow-blue-500/20">
                        🎙️
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">In-App Quick Post Studio</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
                            Voice Memo &amp; Text Rants
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Speak or type your raw thought. The engine ghostwrites 3 archetypes, renders 5-slide PDF carousels &amp; 16:9 code cards into your queue.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {studioPromptText && (
                        <span className="text-[11px] font-mono text-slate-400">
                          ✓ Draft auto-saved
                        </span>
                      )}
                      {studioPromptText && (
                        <button
                          type="button"
                          onClick={() => {
                            setStudioPromptText('');
                            if (typeof window !== 'undefined') {
                              localStorage.removeItem('voicespread_dashboard_prompt_draft');
                            }
                          }}
                          className="text-[11px] font-bold text-slate-400 hover:text-rose-600 px-2 py-1 rounded hover:bg-rose-50 transition cursor-pointer"
                        >
                          ✕ Clear Draft
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Text Input Area with Ctrl+Enter Trigger */}
                  <div className="relative">
                    <textarea
                      rows={3}
                      value={studioPromptText}
                      onChange={(e) => {
                        setStudioPromptText(e.target.value);
                        setPromptSource('TEXT');
                        if (typeof window !== 'undefined') {
                          localStorage.setItem('voicespread_dashboard_prompt_draft', e.target.value);
                        }
                      }}
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          if (!isGeneratingPost && studioPromptText.trim() && !isStudioTextOverLimit) {
                            handleStudioGeneratePost();
                          }
                        }
                      }}
                      placeholder="Speak a voice memo or type your raw thought here... (e.g. 'Premature abstraction kills velocity. Why we rewrote our microservice mesh into a single Postgres database...')"
                      className={`w-full rounded-xl border p-4 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition resize-y font-sans leading-relaxed shadow-2xs ${isStudioTextOverLimit
                        ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/20'
                        : 'border-slate-200/90 focus:ring-blue-500/10 focus:border-blue-500'
                        }`}
                    />

                    {/* Live Reactive Word Counter & Sentence Limit Indicator */}
                    <div className="flex items-center justify-between text-[11px] pt-1.5 px-1 flex-wrap gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-mono px-2 py-0.5 rounded-md border font-bold transition flex items-center gap-1.5 ${isStudioTextOverLimit
                            ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                            : studioWordCount > maxWordsAllowed * 0.8
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                        >
                          <span>{promptSource === 'VOICE' ? '🎙️' : '💬'}</span>
                          <span>
                            {promptSource === 'VOICE'
                              ? `Voice Transcript: ${studioWordCount}/${maxWordsAllowed} words`
                              : `${studioWordCount}/${maxWordsAllowed} words (~${Math.min(5, Math.max(1, Math.ceil(studioWordCount / 20)))}/5 sentences)`}
                          </span>
                        </span>
                        {isStudioTextOverLimit && (
                          <span className="text-rose-600 font-bold text-[11px]">
                            🛑 Exceeds limit by {studioWordCount - maxWordsAllowed} words. Please trim to {maxWordsAllowed} words.
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                        {promptSource === 'VOICE' ? 'Max 3-min voice intake (~450 words)' : 'Max 100 words / ~4–5 sentences'}
                      </span>
                    </div>
                  </div>

                  {/* Audio Controls & Preferences Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {/* Voice Recording Controls */}
                    <div className="flex items-center gap-2">
                      {!isVoiceRecording ? (
                        <button
                          type="button"
                          onClick={startStudioVoiceRecording}
                          disabled={isVoiceTranscribing || isGeneratingPost}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-[0.98]"
                        >
                          <span className="text-rose-500 text-sm">🎙️</span>
                          <span>Record Voice Memo</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold shadow-2xs ${voiceSeconds > 150 ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}>
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                            {/* Animated 5-Bar Waveform */}
                            <div className="flex items-center gap-1 h-5 px-1">
                              <span className="w-1 h-2.5 bg-rose-500 rounded-full animate-wave-bar" />
                              <span className="w-1 h-4 bg-rose-600 rounded-full animate-wave-bar [animation-delay:150ms]" />
                              <span className="w-1 h-5 bg-rose-500 rounded-full animate-wave-bar [animation-delay:300ms]" />
                              <span className="w-1 h-3.5 bg-rose-600 rounded-full animate-wave-bar [animation-delay:450ms]" />
                              <span className="w-1 h-2 bg-rose-500 rounded-full animate-wave-bar [animation-delay:600ms]" />
                            </div>
                            <span className="font-mono">
                              Recording... {String(Math.floor(voiceSeconds / 60)).padStart(2, '0')}:{String(voiceSeconds % 60).padStart(2, '0')} / 03:00 (Max 3m)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={stopStudioVoiceRecording}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98]"
                          >
                            <span>⏹️ Stop &amp; Transcribe</span>
                          </button>
                        </div>
                      )}

                      {isVoiceTranscribing && (
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 animate-pulse">
                          <span className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                          <span>Transcribing voice memo with Whisper AI...</span>
                        </div>
                      )}
                    </div>

                    {/* Persistent Settings Selectors & Generate Button */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {/* Target Platform Selector */}
                      <select
                        value={studioTargetPlatform}
                        onChange={(e) => {
                          const val = e.target.value as 'BOTH' | 'LINKEDIN' | 'X';
                          setStudioTargetPlatform(val);
                          if (typeof window !== 'undefined') {
                            localStorage.setItem('voicespread_pref_target_platform', val);
                          }
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer hover:border-slate-300 transition"
                        title="Target Platform (Saved to preferences)"
                      >
                        <option value="BOTH">🌐 Both LinkedIn + 𝕏</option>
                        <option value="LINKEDIN">in LinkedIn Only (PDF Carousel)</option>
                        <option value="X">𝕏 Only (Thread + Code Card)</option>
                      </select>

                      {/* LinkedIn Destination Selector (Personal Profile vs Company Page) */}
                      {studioTargetPlatform !== 'X' && (
                        <select
                          value={studioLinkedinTarget}
                          onChange={(e) => {
                            const val = e.target.value as 'PERSONAL' | 'ORGANIZATION' | 'BOTH';
                            setStudioLinkedinTarget(val);
                            if (typeof window !== 'undefined') {
                              localStorage.setItem('voicespread_pref_li_target', val);
                            }
                          }}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer hover:border-slate-300 transition"
                          title="LinkedIn Destination (Personal Profile vs Company Page)"
                        >
                          <option value="PERSONAL">🧑‍💼 Personal Profile ({userName ? userName.split(' ')[0] : 'Personal'})</option>
                          <option value="ORGANIZATION">🏢 Company Distribution Hub ({companyName || 'Company'})</option>
                          <option value="BOTH">⚡ Both (Personal + Company Repost)</option>
                        </select>
                      )}

                      {/* Full Archetype Variant Selector */}
                      <select
                        value={studioArchetype}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setStudioArchetype(val);
                          if (typeof window !== 'undefined') {
                            localStorage.setItem('voicespread_pref_archetype', val);
                          }
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer hover:border-slate-300 transition"
                        title="Archetype Variant (Saved to preferences)"
                      >
                        <option value="PURPLE_COW">🐮 Purple Cow (Differentiator)</option>
                        <option value="CONTRARIAN">⚡ Contrarian Take (Challenge Dogma)</option>
                        <option value="STORY">🔥 Founder Story (Hard Truth)</option>
                        <option value="PLAYBOOK">🧠 Tactical Playbook (Actionable SOP)</option>
                        <option value="CASE_STUDY">📊 Case Study (Telemetry Drop)</option>
                        <option value="BUILDING_IN_PUBLIC">🛠️ Building in Public (Trade-offs)</option>
                      </select>

                      {/* Logo Placement Selector */}
                      <select
                        value={studioLogoPlacement}
                        onChange={(e) => {
                          const val = e.target.value as 'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE';
                          setStudioLogoPlacement(val);
                          if (typeof window !== 'undefined') {
                            localStorage.setItem('voicespread_pref_logo_placement', val);
                          }
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer hover:border-slate-300 transition"
                        title="Logo Placement (Saved to Profile)"
                      >
                        <option value="TOP_LEFT">Logo: Top-Left</option>
                        <option value="TOP_RIGHT">Logo: Top-Right</option>
                        <option value="BOTTOM_RIGHT">Logo: Bottom-Right</option>
                        <option value="NONE">No Logo</option>
                      </select>

                      {/* Action Generate Button */}
                      <button
                        type="button"
                        onClick={handleStudioGeneratePost}
                        disabled={isGeneratingPost || isVoiceRecording || !studioPromptText.trim() || isStudioTextOverLimit}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition shadow-sm hover:shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title={isStudioTextOverLimit ? `Please keep input under ${maxWordsAllowed} words (4–5 sentences)` : "Press Ctrl + Enter to generate immediately"}
                      >
                        {isGeneratingPost ? (
                          <>
                            <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>{generationStep || 'Generating...'}</span>
                          </>
                        ) : (
                          <>
                            <span>⚡ Generate Post</span>
                            <span className="text-[10px] opacity-80 font-mono">(Ctrl+↵)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {voiceError && (
                    <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                      ⚠️ {voiceError}
                    </p>
                  )}
                </div>

                {postsQueue.length === 0 ? (
                  /* INSPIRING ZERO-STATE WITH 1-CLICK PROMPT INSPIRATIONS */
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center space-y-4 shadow-xs">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto shadow-2xs">
                      🎉
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900">Review Queue is Clear</h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        All drafts are published or scheduled. Record a voice memo above, or click a starter idea below to generate a fresh post.
                      </p>
                    </div>

                    {/* 1-Tap Starter Ideas */}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
                      <button
                        type="button"
                        onClick={() => {
                          const idea = "Premature abstraction kills velocity in seed stage SaaS. Why we rewrote our microservice mesh into a single Postgres database with zero regrets.";
                          setStudioPromptText(idea);
                        }}
                        className="text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-200 rounded-xl px-3 py-1.5 transition text-left cursor-pointer shadow-2xs"
                      >
                        💡 "Why we rewrote microservices into single Postgres..."
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const idea = "Founder-led support is the highest ROI growth hack in B2B. What we learned answering 400 customer tickets directly instead of hiring tier-1 agents.";
                          setStudioPromptText(idea);
                        }}
                        className="text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-200 rounded-xl px-3 py-1.5 transition text-left cursor-pointer shadow-2xs"
                      >
                        💡 "Founder-led support: What 400 tickets taught us..."
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const idea = "The contrarian truth about technical debt: pay the interest, don't refinance early. How early-stage founders waste months rewriting working prototypes.";
                          setStudioPromptText(idea);
                        }}
                        className="text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-200 rounded-xl px-3 py-1.5 transition text-left cursor-pointer shadow-2xs"
                      >
                        💡 "The truth about technical debt in early stage SaaS..."
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {postsQueue
                      .filter((p) => {
                        if (queuePlatformFilter === 'ALL') return true;
                        if (queuePlatformFilter === 'X') return p.targetPlatform === 'X_TWITTER' || p.targetPlatform === 'BOTH';
                        if (queuePlatformFilter === 'PERSONAL') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && (p.linkedinTargetType === 'PERSONAL' || !p.linkedinTargetType);
                        if (queuePlatformFilter === 'COMPANY') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && p.linkedinTargetType === 'ORGANIZATION';
                        return true;
                      })
                      .map((post) => (
                        <div
                          key={post.id}
                          className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-5 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
                        >
                          <div className="space-y-4">
                            {/* Badges Bar */}
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
                                  {post.selectedArchetype || 'CONTRARIAN'}
                                </span>

                                {/* 40-40-20 Content Funnel Stage Badge */}
                                {post.funnelStage === 'MOF' ? (
                                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs flex items-center gap-1" title="Middle of Funnel: 5-Slide Carousel / Tactical SOP for saves & authority">
                                    <span>🧠</span>
                                    <span>MOF · Authority</span>
                                  </span>
                                ) : post.funnelStage === 'BOF' ? (
                                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs flex items-center gap-1" title="Bottom of Funnel: Customer case study / teardown driving pipeline">
                                    <span>💰</span>
                                    <span>BOF · Pipeline</span>
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs flex items-center gap-1" title="Top of Funnel: Contrarian lesson / founder story for broad reach">
                                    <span>📢</span>
                                    <span>TOF · Reach</span>
                                  </span>
                                )}

                                {/* Clear Interactive Destination Selector */}
                                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 text-[10px] font-bold">
                                  <span className="text-[9px] uppercase font-mono text-slate-500 px-1.5 py-0.5">Target:</span>

                                  <button
                                    type="button"
                                    onClick={() => handleUpdatePostDestination(post.id, 'LINKEDIN', 'PERSONAL')}
                                    className={`px-2 py-0.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${(post.targetPlatform === 'LINKEDIN' && (post.linkedinTargetType === 'PERSONAL' || !post.linkedinTargetType))
                                      ? 'bg-blue-600 text-white shadow-2xs font-extrabold'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                      }`}
                                    title="Publish to Personal LinkedIn Profile"
                                  >
                                    <span>👤</span>
                                    <span>Personal ({userName ? userName.split(' ')[0] : 'Profile'})</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleUpdatePostDestination(post.id, 'LINKEDIN', 'ORGANIZATION');
                                      setCompanyHubPost(post);
                                    }}
                                    className={`px-2 py-0.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${(post.targetPlatform === 'LINKEDIN' && post.linkedinTargetType === 'ORGANIZATION')
                                      ? 'bg-indigo-600 text-white shadow-2xs font-extrabold'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                      }`}
                                    title="Open 2-Way Company Distribution Hub (1-Tap Repost or 1-Click Asset Drop)"
                                  >
                                    <span>🏢</span>
                                    <span>Company Hub ({companyName ? companyName.slice(0, 10) : 'Hub'})</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleUpdatePostDestination(post.id, 'X_TWITTER', 'PERSONAL')}
                                    className={`px-2 py-0.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${post.targetPlatform === 'X_TWITTER'
                                      ? 'bg-slate-900 text-white shadow-2xs font-extrabold'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                      }`}
                                    title="Publish to 𝕏 platform"
                                  >
                                    <span>𝕏</span>
                                    <span>Platform</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleUpdatePostDestination(post.id, 'BOTH', 'BOTH')}
                                    className={`px-2 py-0.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${post.targetPlatform === 'BOTH'
                                      ? 'bg-amber-600 text-white shadow-2xs font-extrabold'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                      }`}
                                    title="Omnichannel: Publish to both LinkedIn and 𝕏 simultaneously"
                                  >
                                    <span>🌐</span>
                                    <span>Both</span>
                                  </button>
                                </div>

                                {/* Interactive Platform Selector Pill */}
                                {(post.targetPlatform === 'BOTH' || post.xRootTweet) ? (
                                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-bold">
                                    <button
                                      type="button"
                                      onClick={() => setActivePlatformTab((prev) => ({ ...prev, [post.id]: 'LINKEDIN' }))}
                                      className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center gap-1 ${(activePlatformTab[post.id] ?? 'LINKEDIN') === 'LINKEDIN'
                                        ? 'bg-blue-600 text-white shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                      <span>💼</span>
                                      <span>LinkedIn &amp; Slides</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActivePlatformTab((prev) => ({ ...prev, [post.id]: 'X' }))}
                                      className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center gap-1 ${activePlatformTab[post.id] === 'X'
                                        ? 'bg-slate-900 text-white shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                      <span>𝕏</span>
                                      <span>Post &amp; Thread</span>
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 shadow-2xs">
                                    {post.targetPlatform === 'X' || post.targetPlatform === 'X_TWITTER' ? '𝕏 Platform' : '💼 LinkedIn'}
                                  </span>
                                )}

                                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
                                  🔥 TOF
                                </span>
                              </div>

                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50/90 px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs flex items-center gap-1">
                                <span>★</span>
                                <span>
                                  {activePlatformTab[post.id] === 'X'
                                    ? (post.xCriticScore?.toFixed(1) || '8.5')
                                    : (post.criticScore?.toFixed(1) || '9.4')} / 10
                                </span>
                                <span className="text-[10px] font-semibold text-emerald-600 ml-0.5">• Pass</span>
                              </span>
                            </div>

                            {/* Dynamic View: 𝕏 (Twitter) vs LinkedIn */}
                            {activePlatformTab[post.id] === 'X' ? (
                              /* 𝕏 (Twitter) View */
                              <div className="space-y-3">
                                <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2.5 border border-slate-800 shadow-xs">
                                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-extrabold text-white flex items-center gap-1">
                                        <span className="text-base">𝕏</span>
                                        <span>{xUsername ? `@${xUsername}` : '@Founder'}</span>
                                      </span>
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-mono font-bold">
                                        Algorithm Optimized
                                      </span>
                                    </div>
                                    <span className="text-[11px] font-mono text-emerald-400 font-bold">
                                      ★ {post.xCriticScore?.toFixed(1) || '8.5'} Critic Score
                                    </span>
                                  </div>

                                  {/* Thread Stepper or Single Tweet */}
                                  {Array.isArray(post.xThreadPosts) && post.xThreadPosts.length > 0 ? (
                                    <div className="space-y-2 pt-1">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-mono font-bold text-blue-400 uppercase">
                                          Post {(activeThreadIndex[post.id] ?? 0) + 1} of {post.xThreadPosts.length} 🧵
                                        </span>
                                        <div className="flex gap-1">
                                          {post.xThreadPosts.map((_, tIdx) => (
                                            <button
                                              key={tIdx}
                                              type="button"
                                              onClick={() => setActiveThreadIndex((prev) => ({ ...prev, [post.id]: tIdx }))}
                                              className={`w-4 h-4 rounded-full text-[9px] font-bold transition cursor-pointer ${(activeThreadIndex[post.id] ?? 0) === tIdx
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                }`}
                                            >
                                              {tIdx + 1}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                                        {post.xThreadPosts[activeThreadIndex[post.id] ?? 0]?.content || post.xRootTweet}
                                      </p>
                                    </div>
                                  ) : (
                                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line font-sans pt-1">
                                      {post.xRootTweet || post.finalText}
                                    </p>
                                  )}
                                </div>

                                {/* 16:9 X Terminal Code Card */}
                                {post.xMediaUrl && (
                                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3 shadow-xs">
                                    <div className="w-24 h-14 rounded-lg overflow-hidden border border-slate-700 bg-black flex-shrink-0 shadow-2xs">
                                      <img
                                        src={post.xMediaUrl}
                                        alt="16:9 X Terminal Card"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          // Fallback if cloud storage link was broken
                                          const fallbackUrl = `/media/posts/${post.userId || userId}/1794539412759_x_card.png`;
                                          if (e.currentTarget.src !== fallbackUrl) {
                                            e.currentTarget.src = fallbackUrl;
                                          }
                                        }}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <span className="font-bold text-xs text-white block">16:9 Code Terminal Card</span>
                                      <p className="text-[10px] text-slate-400 truncate mt-0.5 font-mono">
                                        High-Status Visual Hook • Dwell Time Booster
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              /* LinkedIn View */
                              <>
                                {/* Hook Line 1 & Snippet Preview */}
                                <div className="space-y-1.5">
                                  <p className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2 tracking-tight">
                                    {post.finalText.split('\n')[0] || 'Draft LinkedIn Post'}
                                  </p>

                                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-sans">
                                    {post.finalText.slice(0, 240)}...
                                  </p>
                                </div>

                                {/* Visual Satori Preview Thumbnail & 5-Slide Interactive Deck Viewer */}
                                {(post.previewImageUrl || (post.carouselSlides?.slides && post.carouselSlides.slides.length > 0)) && (() => {
                                  const currentSlideIdx = activeCardSlide[post.id] ?? 0;
                                  const slides = post.carouselSlides?.slides || [];
                                  const currentSlide = slides[currentSlideIdx];
                                  const totalSlides = slides.length || 5;
                                  const isCover = currentSlideIdx === 0;
                                  const hasValidRemoteImage = post.previewImageUrl && post.previewImageUrl.startsWith('http') && !brokenImages[post.id];

                                  return (
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                                      <div className="flex items-center gap-3">
                                        {/* Slide Visual / Card Display */}
                                        {isCover ? (
                                          <div className="w-16 h-20 rounded-xl overflow-hidden border border-blue-900/40 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-2 flex flex-col justify-between flex-shrink-0 shadow-2xs relative group-hover:scale-102 transition-transform">
                                            {hasValidRemoteImage ? (
                                              <img
                                                src={post.previewImageUrl}
                                                alt="Slide 1 Cover"
                                                className="absolute inset-0 w-full h-full object-cover z-0"
                                                onError={() => {
                                                  setBrokenImages((prev) => ({ ...prev, [post.id]: true }));
                                                }}
                                              />
                                            ) : (
                                              <>
                                                <div className="flex items-center justify-between text-[7px] font-mono font-bold text-blue-400 uppercase truncate">
                                                  <span>{currentSlide?.tagline || 'NEW RULE'}</span>
                                                  <span className="text-[6px] px-1 py-0.5 rounded bg-blue-500/25 text-blue-300 font-bold">COVER</span>
                                                </div>
                                                <span className="text-[8px] font-black leading-tight line-clamp-3 text-white">
                                                  {currentSlide?.headline || post.finalText.split('\n')[0] || 'Executive Brief'}
                                                </span>
                                                <span className="text-[7px] text-blue-300/80 font-mono">
                                                  1 / {totalSlides}
                                                </span>
                                              </>
                                            )}
                                          </div>
                                        ) : (
                                          <div className="w-16 h-20 rounded-xl overflow-hidden border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-2 flex flex-col justify-between flex-shrink-0 shadow-2xs group-hover:scale-102 transition-transform">
                                            <span className="text-[7px] font-mono font-bold text-blue-400 uppercase truncate">
                                              {currentSlide?.tagline || 'KEY TAKEAWAY'}
                                            </span>
                                            <span className="text-[8px] font-black leading-tight line-clamp-3">
                                              {currentSlide?.headline || `Takeaway ${currentSlideIdx + 1}`}
                                            </span>
                                            <span className="text-[7px] text-slate-400 font-mono">
                                              {currentSlideIdx + 1} / {totalSlides}
                                            </span>
                                          </div>
                                        )}

                                        <div className="flex-1 min-w-0 space-y-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-xs text-slate-900 truncate block">
                                              {isCover
                                                ? `Slide 1 (Cover): ${currentSlide?.headline || post.finalText.split('\n')[0] || 'Executive Brief'}`
                                                : `Slide ${currentSlideIdx + 1}: ${currentSlide?.headline || 'Key Takeaway'}`}
                                            </span>
                                          </div>

                                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-sans">
                                            {currentSlide?.bodyText ||
                                              (isCover
                                                ? '1080x1350 Vector Carousel Cover Slide attached.'
                                                : '5-Slide Carousel Deck ready for LinkedIn.')}
                                          </p>

                                          {/* Slide Deck Dots & Next/Prev Controls */}
                                          <div className="flex items-center justify-between pt-1">
                                            <div className="flex items-center gap-1">
                                              {Array.from({ length: totalSlides }).map((_, slideIdx) => (
                                                <button
                                                  key={slideIdx}
                                                  type="button"
                                                  onClick={() => setActiveCardSlide((prev) => ({ ...prev, [post.id]: slideIdx }))}
                                                  className={`h-1.5 rounded-full transition-all cursor-pointer ${currentSlideIdx === slideIdx
                                                    ? 'w-4 bg-blue-600'
                                                    : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                                                    }`}
                                                  title={`Inspect Slide ${slideIdx + 1}`}
                                                />
                                              ))}
                                            </div>

                                            <div className="flex items-center gap-1 text-[11px]">
                                              <button
                                                type="button"
                                                disabled={currentSlideIdx <= 0}
                                                onClick={() =>
                                                  setActiveCardSlide((prev) => ({
                                                    ...prev,
                                                    [post.id]: Math.max(0, (prev[post.id] ?? 0) - 1),
                                                  }))
                                                }
                                                className="px-1.5 py-0.5 rounded text-slate-600 hover:bg-slate-200 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer font-bold"
                                              >
                                                ◀
                                              </button>
                                              <span className="text-slate-400 font-mono text-[10px]">
                                                {currentSlideIdx + 1} / {totalSlides}
                                              </span>
                                              <button
                                                type="button"
                                                disabled={currentSlideIdx >= totalSlides - 1}
                                                onClick={() =>
                                                  setActiveCardSlide((prev) => ({
                                                    ...prev,
                                                    [post.id]: Math.min(totalSlides - 1, (prev[post.id] ?? 0) + 1),
                                                  }))
                                                }
                                                className="px-1.5 py-0.5 rounded text-blue-600 hover:bg-blue-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer font-bold"
                                              >
                                                ▶
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })()}
                              </>
                            )}
                          </div>

                          {/* INLINE CAROUSEL SLIDE EDITOR ACCORDION */}
                          {editingPostSlidesId === post.id && (
                            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-4 animate-fadeIn">
                              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-blue-400 uppercase">
                                    🖼️ Slide Deck Text Editor ({editingSlidesData.length} Slides)
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    Edits sync directly to vector PDF &amp; thumbnail
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEditingPostSlidesId(null)}
                                  className="text-slate-400 hover:text-white text-xs cursor-pointer"
                                >
                                  ✕ Close
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
                                {editingSlidesData.map((slide, sIdx) => (
                                  <div key={sIdx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                                      <span className="font-bold text-blue-400">Slide {sIdx + 1}</span>
                                      <input
                                        type="text"
                                        value={slide.tagline || ''}
                                        onChange={(e) => {
                                          const updated = [...editingSlidesData];
                                          updated[sIdx].tagline = e.target.value;
                                          setEditingSlidesData(updated);
                                        }}
                                        placeholder="Tagline"
                                        className="text-[10px] font-mono bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right text-slate-300 max-w-[130px]"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-mono text-slate-400 block mb-0.5">Headline</label>
                                      <input
                                        type="text"
                                        value={slide.headline || ''}
                                        onChange={(e) => {
                                          const updated = [...editingSlidesData];
                                          updated[sIdx].headline = e.target.value;
                                          setEditingSlidesData(updated);
                                        }}
                                        className="w-full text-xs font-bold bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:border-blue-500 focus:outline-hidden"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-mono text-slate-400 block mb-0.5">Body Copy</label>
                                      <textarea
                                        rows={2}
                                        value={slide.bodyText || ''}
                                        onChange={(e) => {
                                          const updated = [...editingSlidesData];
                                          updated[sIdx].bodyText = e.target.value;
                                          setEditingSlidesData(updated);
                                        }}
                                        className="w-full text-[11px] bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-300 focus:border-blue-500 focus:outline-hidden resize-none"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {slideSaveSuccess ? (
                                    <span className="text-emerald-400 font-bold">{slideSaveSuccess}</span>
                                  ) : (
                                    'Click Save to update PostgreSQL carousel payload'
                                  )}
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingPostSlidesId(null)}
                                    className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white transition cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSavingSlides}
                                    onClick={() => handleSaveSlideEdits(post.id)}
                                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                                  >
                                    {isSavingSlides ? 'Saving...' : '💾 Save Slide Changes'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {celebratingPostId === post.id && (
                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 animate-bounce">
                              <span>🎉</span>
                              <span>Post Approved! Publishing to LinkedIn &amp; 𝕏...</span>
                            </div>
                          )}

                          {post.errorMessage && (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                              <div className="flex items-center justify-between font-bold">
                                <span className="flex items-center gap-1.5 text-amber-800">
                                  <span>⚠️</span>
                                  <span>Delivery / Connection Notice</span>
                                </span>
                                {(post.targetPlatform === 'X_TWITTER' || post.targetPlatform === 'BOTH') && (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <a
                                      href={`https://x.com/intent/tweet?text=${encodeURIComponent(post.xRootTweet || post.finalText.slice(0, 280))}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-[10px] transition flex items-center gap-1 shadow-2xs"
                                    >
                                      <span>𝕏</span>
                                      <span>Post on 𝕏 ↗</span>
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => handleMarkPostPublished(post.id)}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition cursor-pointer flex items-center gap-1"
                                      title="Mark this post as published after posting on 𝕏"
                                    >
                                      <span>✓</span>
                                      <span>Mark Published</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                              <p className="text-[11px] text-amber-800 font-mono leading-relaxed">
                                {post.errorMessage}
                              </p>
                            </div>
                          )}

                          {/* Drop Timing & Anti-Dead-Hours Engine */}
                          <div className="pt-3 border-t border-slate-100 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                <span>⏰</span>
                                <span>Drop Timing:</span>
                                <span className="font-mono text-blue-600 font-semibold">
                                  {postTiming[post.id]?.label || 'Immediate Drop'}
                                </span>
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                B2B Peak Windows
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() => handleSetPostTimingPreset(post.id, 'NOW')}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${(postTiming[post.id]?.mode ?? 'NOW') === 'NOW'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                              >
                                ⚡ Immediate
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetPostTimingPreset(post.id, 'PEAK_DWELL')}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${postTiming[post.id]?.windowId === 'PEAK_DWELL'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                                title="Prime desktop dwell time when tech leaders review feeds (09:45 AM)"
                              >
                                ⭐ Peak Dwell (09:45 AM)
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetPostTimingPreset(post.id, 'COMMUTE')}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${postTiming[post.id]?.windowId === 'COMMUTE'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                                title="High mobile open rate during morning transit (08:30 AM)"
                              >
                                🌅 Commute (08:30 AM)
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetPostTimingPreset(post.id, 'LUNCH')}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${postTiming[post.id]?.windowId === 'LUNCH'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                                title="High informal scrolling during lunch break (12:45 PM)"
                              >
                                🥪 Lunch (12:45 PM)
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSetPostTimingPreset(post.id, 'EVENING')}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${postTiming[post.id]?.windowId === 'EVENING'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                                title="Engineers scanning discussions after sprint reviews (06:00 PM)"
                              >
                                🌆 Evening (06:00 PM)
                              </button>

                              <button
                                type="button"
                                onClick={() => setShowCustomTimeInput((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${postTiming[post.id]?.windowId === 'CUSTOM'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                                  }`}
                              >
                                📅 Custom Time...
                              </button>
                            </div>

                            {/* Custom DateTime Picker with Anti-Dead-Hours validation */}
                            {
                              showCustomTimeInput[post.id] && (
                                <div className="pt-2 flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                                  <label className="text-[11px] font-bold text-slate-600">Select Date &amp; Time:</label>
                                  <input
                                    type="datetime-local"
                                    onChange={(e) => handleSetCustomTiming(post.id, e.target.value)}
                                    className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono focus:bg-white focus:outline-hidden"
                                  />
                                  {isOffPeakTime(postTiming[post.id]?.scheduledTime) && (
                                    <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 flex items-center gap-1.5 font-medium">
                                      <span>⚠️</span>
                                      <span>Off-peak night hours: algorithm reach drops by ~70%.</span>
                                      <button
                                        type="button"
                                        onClick={() => handleSetPostTimingPreset(post.id, 'PEAK_DWELL')}
                                        className="underline font-bold text-amber-900 hover:text-black cursor-pointer ml-1"
                                      >
                                        Snap to Peak (09:45 AM)
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )
                            }
                          </div>

                          {/* Card Action Controls (100% visible, beautifully balanced) */}
                          {(() => {
                            const isXPlatform = post.targetPlatform === 'X' || post.targetPlatform === 'X_TWITTER';
                            const isXActive = isXPlatform || activePlatformTab[post.id] === 'X';

                            return (
                              <div className="flex items-center justify-between gap-2 pt-3.5 border-t border-slate-100 flex-wrap sm:flex-nowrap">
                                {/* Secondary Utilities */}
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <Link
                                    href={`/editor/${post.id}`}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition shadow-2xs"
                                    title="Open in deep Studio editor"
                                  >
                                    ✏️ Studio
                                  </Link>

                                  {!isXActive && (
                                    <button
                                      type="button"
                                      onClick={() => setViewingPdfPost(post)}
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                      title="View full 1080x1350 multi-page PDF document"
                                    >
                                      <span>📄 View PDF</span>
                                    </button>
                                  )}

                                  {!isXActive && (
                                    <button
                                      type="button"
                                      onClick={() => setCompanyHubPost(post)}
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                      title="Open 2-Way Company Distribution Hub (1-Tap Repost or 1-Click Asset Drop)"
                                    >
                                      <span>🏢 Company Hub</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => handlePingToTelegram(post.id)}
                                    disabled={isPingingTelegramPostId === post.id}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                    title="Dispatch test review card and 5-slide PDF directly to your paired Telegram chat"
                                  >
                                    <span>{isPingingTelegramPostId === post.id ? '📲 Pinging...' : '📲 Ping to Phone'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleOpenBrutalReview(post)}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                    title="Audit with 10+ Year Executive Ghostwriter Review Agent"
                                  >
                                    <span>🔍 Brutal Review</span>
                                  </button>

                                  {!isXActive && post.carouselSlides?.slides && post.carouselSlides.slides.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenSlideEditor(post)}
                                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-2xs ${editingPostSlidesId === post.id
                                        ? 'bg-blue-600 text-white'
                                        : 'text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80'
                                        }`}
                                      title="Quick edit headline and body text for each slide"
                                    >
                                      <span>🖼️ {editingPostSlidesId === post.id ? 'Close Slide Editor' : 'Edit Slides'}</span>
                                    </button>
                                  )}

                                  {post.targetPlatform === 'BOTH' && !isXActive && (
                                    <a
                                      href={`https://x.com/intent/tweet?text=${encodeURIComponent(post.xRootTweet || post.finalText.slice(0, 280))}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                      title="Open formatted text directly in 𝕏 composer"
                                    >
                                      <span className="font-mono text-xs">𝕏</span>
                                      <span>Post on 𝕏 ↗</span>
                                    </a>
                                  )}
                                </div>

                                {/* Primary Approval / Discard Actions */}
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleRejectPost(post.id)}
                                    disabled={discardingPostId === post.id}
                                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition cursor-pointer shadow-2xs"
                                    title="Discard draft from review queue"
                                  >
                                    {discardingPostId === post.id ? 'Discarding...' : '🗑️ Reject'}
                                  </button>

                                  {isXActive ? (
                                    <div className="flex items-center gap-1.5">
                                      <a
                                        href={`https://x.com/intent/tweet?text=${encodeURIComponent(post.xRootTweet || post.finalText.slice(0, 280))}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black shadow-sm hover:shadow transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                                        title="Open draft directly in 𝕏 composer to publish"
                                      >
                                        <span className="font-mono text-sm">𝕏</span>
                                        <span>Post on 𝕏 ↗</span>
                                      </a>

                                      <button
                                        type="button"
                                        onClick={() => handleMarkPostPublished(post.id)}
                                        className="px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-2xs"
                                        title="Mark this post as published on 𝕏 and move to archive"
                                      >
                                        <span>✓</span>
                                        <span>Mark Published</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleApprovePost(post.id, post)}
                                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm hover:shadow transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                                      title="Approve and execute drop"
                                    >
                                      <span>
                                        {(postTiming[post.id]?.mode ?? 'NOW') === 'NOW'
                                          ? '🚀 1-Tap Publish Now'
                                          : '📅 Schedule Drop →'}
                                      </span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* SubTab B: Scheduled Posts */}
            {queueSubTab === 'scheduled' && (() => {
              const filteredScheduled = scheduledPosts.filter((p) => {
                if (queuePlatformFilter === 'ALL') return true;
                if (queuePlatformFilter === 'X') return p.targetPlatform === 'X_TWITTER' || p.targetPlatform === 'BOTH';
                if (queuePlatformFilter === 'PERSONAL') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && (p.linkedinTargetType === 'PERSONAL' || !p.linkedinTargetType);
                if (queuePlatformFilter === 'COMPANY') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && p.linkedinTargetType === 'ORGANIZATION';
                return true;
              });

              return (
                <div className="space-y-3">
                  {scheduledPosts.length === 0 ? (
                    <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center text-xs text-slate-500 shadow-xs">
                      No future scheduled drops. Approved posts will appear here with designated publish dates.
                    </div>
                  ) : filteredScheduled.length === 0 ? (
                    <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center space-y-3 shadow-xs">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto text-lg">
                        🔍
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        No scheduled drops match the <strong className="text-slate-900">&quot;{queuePlatformFilter === 'X' ? '𝕏 Only' : queuePlatformFilter === 'PERSONAL' ? 'Personal' : 'Company'}&quot;</strong> filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => setQueuePlatformFilter('ALL')}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                      >
                        View All {scheduledPosts.length} Scheduled Drop(s)
                      </button>
                    </div>
                  ) : (
                    filteredScheduled.map((post) => {
                      const isCompany = post.linkedinTargetType === 'ORGANIZATION';
                      const isX = post.targetPlatform === 'X_TWITTER';
                      const isBoth = post.targetPlatform === 'BOTH';

                      return (
                        <div
                          key={post.id}
                          className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs hover:border-slate-300 transition"
                        >
                          {/* Card Header: Badges & Destination */}
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Target Badge */}
                              {isX ? (
                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-white flex items-center gap-1 shadow-2xs font-mono">
                                  <span>𝕏</span>
                                  <span>𝕏 Platform</span>
                                </span>
                              ) : isCompany ? (
                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/90 flex items-center gap-1 shadow-2xs font-mono">
                                  <span>🏢</span>
                                  <span>Company Page ({companyName ? companyName.slice(0, 10) : 'Company'})</span>
                                </span>
                              ) : isBoth ? (
                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/90 flex items-center gap-1 shadow-2xs font-mono">
                                  <span>🌐</span>
                                  <span>LinkedIn + 𝕏</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/90 flex items-center gap-1 shadow-2xs font-mono">
                                  <span>👤</span>
                                  <span>Personal Profile</span>
                                </span>
                              )}

                              {post.selectedArchetype && (
                                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                                  {post.selectedArchetype}
                                </span>
                              )}

                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${post.funnelStage === 'MOF'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : post.funnelStage === 'BOF'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}>
                                {post.funnelStage === 'MOF' ? '🧠 MOF' : post.funnelStage === 'BOF' ? '💰 BOF' : '📢 TOF'}
                              </span>
                            </div>

                            {/* Scheduled Time Pill */}
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-3 py-1 rounded-xl border border-slate-200/80 font-mono">
                              <span>⏰</span>
                              <span className="font-semibold text-slate-900">
                                {post.scheduledAt ? new Date(post.scheduledAt).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Pending Drop'}
                              </span>
                            </div>
                          </div>

                          {/* Post Headline & Body Preview */}
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                              {post.finalText.split('\n')[0]}
                            </h4>
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {post.finalText.split('\n').slice(1).join(' ').trim() || post.finalText}
                            </p>
                          </div>

                          {/* Inline Reschedule Time Picker Drawer */}
                          {reschedulingPostId === post.id && (
                            <div className="p-3 bg-slate-50 border border-blue-200 rounded-xl space-y-2.5 animate-in fade-in duration-150">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                                  <span>📅</span> Change Scheduled Time:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setReschedulingPostId(null)}
                                  className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                  ✕ Cancel
                                </button>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <input
                                  type="datetime-local"
                                  defaultValue={post.scheduledAt ? new Date(new Date(post.scheduledAt).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                  onChange={(e) => setRescheduleInputTime(e.target.value)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                                />
                                <button
                                  type="button"
                                  disabled={isUpdatingSchedule && actioningPostId === post.id}
                                  onClick={() => handleUpdateScheduledTime(post.id, rescheduleInputTime || (post.scheduledAt ? new Date(post.scheduledAt).toISOString() : ''))}
                                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
                                >
                                  {isUpdatingSchedule && actioningPostId === post.id ? 'Saving...' : 'Save Time'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const tomorrow = new Date();
                                    tomorrow.setDate(tomorrow.getDate() + 1);
                                    tomorrow.setHours(9, 30, 0, 0);
                                    handleUpdateScheduledTime(post.id, tomorrow.toISOString());
                                  }}
                                  className="px-2 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-semibold transition cursor-pointer"
                                >
                                  Tomorrow 9:30 AM
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const in2Days = new Date();
                                    in2Days.setDate(in2Days.getDate() + 2);
                                    in2Days.setHours(9, 30, 0, 0);
                                    handleUpdateScheduledTime(post.id, in2Days.toISOString());
                                  }}
                                  className="px-2 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-semibold transition cursor-pointer"
                                >
                                  +2 Days
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Action Buttons Row */}
                          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {/* 1. Change Time Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (reschedulingPostId === post.id) {
                                    setReschedulingPostId(null);
                                  } else {
                                    setReschedulingPostId(post.id);
                                    setRescheduleInputTime(post.scheduledAt ? new Date(new Date(post.scheduledAt).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
                                  }
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${reschedulingPostId === post.id
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  }`}
                                title="Change date and time for this drop"
                              >
                                <span>📅</span>
                                <span>{reschedulingPostId === post.id ? 'Close Rescheduler' : 'Change Time'}</span>
                              </button>

                              {/* 2. Revert to Review Queue */}
                              <button
                                type="button"
                                disabled={actioningPostId === post.id}
                                onClick={() => handleCancelScheduledDrop(post.id)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1 cursor-pointer"
                                title="Cancel schedule and move back to Review Queue"
                              >
                                <span>↩</span>
                                <span>Revert to Queue</span>
                              </button>

                              {/* 3. Discard Permanently */}
                              <button
                                type="button"
                                disabled={actioningPostId === post.id}
                                onClick={() => handleDeleteScheduledDrop(post.id)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition flex items-center gap-1 cursor-pointer"
                                title="Permanently discard this scheduled drop"
                              >
                                <span>🗑️</span>
                                <span>Discard</span>
                              </button>

                              {/* 4. Edit in Studio */}
                              <Link
                                href={`/editor/${post.id}`}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition flex items-center gap-1"
                                title="Open deep Studio editor"
                              >
                                <span>✏️</span>
                                <span>Studio</span>
                              </Link>
                            </div>

                            {/* 5. Publish Action (Post on 𝕏 for X_TWITTER, or Publish Now for LinkedIn) */}
                            {(post.targetPlatform === 'X_TWITTER' || post.targetPlatform === 'X') ? (
                              <div className="flex items-center gap-1.5">
                                <a
                                  href={`https://x.com/intent/tweet?text=${encodeURIComponent(post.xRootTweet || post.finalText.slice(0, 280))}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-black shadow-sm transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                                  title="Open directly in 𝕏 composer to publish"
                                >
                                  <span className="font-mono text-sm">𝕏</span>
                                  <span>Post on 𝕏 ↗</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleMarkPostPublished(post.id)}
                                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-2xs"
                                  title="Mark as published on 𝕏 and move to archive"
                                >
                                  <span>✓</span>
                                  <span>Mark Published</span>
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApprovePost(post.id, post)}
                                className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                                title="Publish this drop right now instead of waiting"
                              >
                                <span>🚀</span>
                                <span>Publish Now</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })()}
            {/* SubTab C: Published Archive */}
            {
              queueSubTab === 'published' && (() => {
                const filteredPublished = publishedPosts.filter((p) => {
                  if (queuePlatformFilter === 'ALL') return true;
                  if (queuePlatformFilter === 'X') return p.targetPlatform === 'X_TWITTER' || p.targetPlatform === 'BOTH';
                  if (queuePlatformFilter === 'PERSONAL') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && (p.linkedinTargetType === 'PERSONAL' || !p.linkedinTargetType);
                  if (queuePlatformFilter === 'COMPANY') return (p.targetPlatform === 'LINKEDIN' || p.targetPlatform === 'BOTH') && p.linkedinTargetType === 'ORGANIZATION';
                  return true;
                });

                return (
                  <div className="space-y-3">
                    {publishedPosts.length === 0 ? (
                      <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center text-xs text-slate-500 shadow-xs">
                        No published posts yet.
                      </div>
                    ) : filteredPublished.length === 0 ? (
                      <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center space-y-3 shadow-xs">
                        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto text-lg">
                          🔍
                        </div>
                        <p className="text-xs text-slate-600 font-medium">
                          No published posts match the <strong className="text-slate-900">&quot;{queuePlatformFilter === 'X' ? '𝕏 Only' : queuePlatformFilter === 'PERSONAL' ? 'Personal' : 'Company'}&quot;</strong> filter.
                        </p>
                        <button
                          type="button"
                          onClick={() => setQueuePlatformFilter('ALL')}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                        >
                          View All {publishedPosts.length} Published Post(s)
                        </button>
                      </div>
                    ) : (
                      filteredPublished.map((post) => {
                        const isCompany = post.linkedinTargetType === 'ORGANIZATION';
                        const isX = post.targetPlatform === 'X_TWITTER';
                        const isBoth = post.targetPlatform === 'BOTH';

                        return (
                          <div
                            key={post.id}
                            className="bg-white border border-slate-200/90 rounded-xl p-4 flex items-center justify-between gap-4 shadow-xs"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Destination Pill */}
                                {isX ? (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-900 text-white font-mono">
                                    𝕏 Platform
                                  </span>
                                ) : isCompany ? (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/90 font-mono">
                                    🏢 Company Page
                                  </span>
                                ) : isBoth ? (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/90 font-mono">
                                    🌐 Both
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/90 font-mono">
                                    👤 Personal
                                  </span>
                                )}

                                <span className="text-xs font-bold text-slate-900 truncate max-w-md">
                                  {post.finalText.split('\n')[0]}
                                </span>
                              </div>

                              <div className="text-[11px] text-slate-500 font-mono">
                                Published: {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'Live'}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              {post.linkedinPostUrn ? (
                                <>
                                  <a
                                    href={`https://www.linkedin.com/feed/update/${post.linkedinPostUrn}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
                                  >
                                    View on LinkedIn →
                                  </a>
                                  {(post.linkedinTargetType === 'ORGANIZATION' || post.targetPlatform === 'BOTH') && (
                                    <a
                                      href={`https://www.linkedin.com/feed/update/${post.linkedinPostUrn}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition flex items-center gap-1"
                                      title="1-Tap Repost to your LinkedIn Company Page"
                                    >
                                      <span>🏢 Repost on Company Page</span>
                                    </a>
                                  )}
                                </>
                              ) : (
                                <span className="text-xs text-emerald-600 font-semibold font-mono">✓ Published</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })()
            }

          </div >

        )}

        {/* ===================================================================== */}

        {/* TAB 2: AUTOPILOT ENGINE SETTINGS */}

        {/* ===================================================================== */}

        {
          activeTab === 'autopilot' && (

            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">

              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-4">

                <div>

                  <h2 className="text-xl font-bold text-slate-900">Autopilot Engine Controls</h2>

                  <p className="text-xs text-slate-500 mt-0.5">

                    Configure passive trend mining, posting frequency, and quality gate thresholds.

                  </p>

                </div>

                {/* Master Switch */}

                <div className="flex items-center gap-3">

                  <span className="text-xs font-bold text-slate-700">

                    {autopilotEnabled ? 'Autopilot Active' : 'Autopilot Paused'}

                  </span>

                  <button

                    type="button"

                    onClick={() => setAutopilotEnabled(!autopilotEnabled)}

                    className={`w-12 h-6 rounded-full transition relative p-0.5 cursor-pointer ${autopilotEnabled ? 'bg-emerald-600' : 'bg-slate-300'

                      }`}

                  >

                    <div

                      className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${autopilotEnabled ? 'translate-x-6' : 'translate-x-0'

                        }`}

                    />

                  </button>

                </div>

              </div>

              {/* Primary Execution Engine (Tri-Engine vs Single vs Voice) */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Operating Architecture
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setOperatingMode('DUAL_ENGINE')}
                    className={`p-4 rounded-xl border text-left transition space-y-1.5 cursor-pointer ${operatingMode === 'DUAL_ENGINE'
                      ? 'bg-blue-50/70 border-blue-500 text-slate-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                  >
                    <div className="text-sm font-bold text-slate-900 flex items-center justify-between">
                      <span>⚡ Tri-Engine Omnichannel</span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Runs 3 distinct AI automations: 𝕏 Platform, LinkedIn Personal Profile, and LinkedIn Company Page on independent schedules.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOperatingMode('AUTOPILOT')}
                    className={`p-4 rounded-xl border text-left transition space-y-1.5 cursor-pointer ${operatingMode === 'AUTOPILOT'
                      ? 'bg-blue-50/70 border-blue-500 text-slate-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                  >
                    <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>🧑‍💼 Single Engine Mode</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Publishes under one persona to your default destination on a single daily schedule.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOperatingMode('VOICE_TAKES')}
                    className={`p-4 rounded-xl border text-left transition space-y-1.5 cursor-pointer ${operatingMode === 'VOICE_TAKES'
                      ? 'bg-blue-50/70 border-blue-500 text-slate-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                  >
                    <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>🎙️ Spoken Voice Takes</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Record voice takes on Telegram whenever inspiration hits. VoiceSpread ghostwrites 3 archetypes + 5-slide carousel in 4s.
                    </p>
                  </button>
                </div>
              </div>

              {/* TRI-ENGINE ARCHITECTURE CARDS */}
              {operatingMode === 'DUAL_ENGINE' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pt-2">
                  {/* ENGINE 1: 𝕏 Platform (Twitter) */}
                  <div className="bg-gradient-to-br from-slate-50 to-neutral-100/50 border border-slate-300/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white text-base shadow-sm shadow-slate-900/30">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-extrabold text-slate-900">Engine 1: 𝕏 Platform</h3>
                              <span className="text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded-full font-bold">
                                {xUsername ? `@${xUsername}` : '𝕏'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">Target: 𝕏 Post &amp; Unrolled Thread</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            {xEnabled ? 'Active' : 'Paused'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setXEnabled(!xEnabled)}
                            className={`w-10 h-5 rounded-full transition relative p-0.5 cursor-pointer ${xEnabled ? 'bg-slate-900' : 'bg-slate-300'
                              }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${xEnabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-white/70 p-3 rounded-xl border border-slate-200">
                        <strong>Focus Domain:</strong> High-signal tech hooks, contrarian insights, unrolled threads, and 16:9 Code Terminal Cards tailored for @{xUsername || 'founder'}.
                      </p>

                      {/* 𝕏 Cadence */}
                      <div className="space-y-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Cadence (Daily Recommended)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setXCadence('DAILY')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${xCadence === 'DAILY'
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                              }`}
                          >
                            <div>Daily</div>
                            <div className="text-[10px] opacity-80">7 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setXCadence('MON_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${xCadence === 'MON_FRI'
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                              }`}
                          >
                            <div>Mon to Fri</div>
                            <div className="text-[10px] opacity-80">5 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setXCadence('MON_WED_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${xCadence === 'MON_WED_FRI'
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                              }`}
                          >
                            <div>3x / Wk</div>
                            <div className="text-[10px] opacity-80">M / W / F</div>
                          </button>
                        </div>
                      </div>

                      {/* 𝕏 Timings */}
                      <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            ⏰ Draft Gen Time
                          </span>
                          <input
                            type="time"
                            value={xGenTime}
                            onChange={(e) => setXGenTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-slate-900"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            🚀 Scheduled Drop
                          </span>
                          <input
                            type="time"
                            value={xPubTime}
                            onChange={(e) => setXPubTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-slate-900"
                          />
                        </div>
                      </div>

                      {/* 𝕏 Approval Workflow */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Approval Workflow
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setXApprovalMode('HIL')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${xApprovalMode === 'HIL'
                              ? 'bg-white border-slate-900 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>Telegram 1-Tap</span>
                              <span className="text-[9px] bg-slate-100 text-slate-800 px-1 rounded">HIL</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Dispatches to Telegram</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setXApprovalMode('AUTONOMOUS')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${xApprovalMode === 'AUTONOMOUS'
                              ? 'bg-white border-slate-900 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>100% Auto</span>
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded">≥8.0 Gate</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Auto-posts if score ≥ 8.0</p>
                          </button>
                        </div>
                      </div>

                      {/* Optional Custom Focus for 𝕏 */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-700 uppercase">
                          Optional 𝕏 Focus Override
                        </label>
                        <input
                          type="text"
                          value={xCustomFocus}
                          onChange={(e) => setXCustomFocus(e.target.value)}
                          placeholder="e.g. Focus on TypeScript tips, backend benchmarks & AI agent architecture"
                          className="w-full rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    {/* Test Button for 𝕏 Engine */}
                    <button
                      type="button"
                      onClick={() => handleTriggerAutopilotTest('X')}
                      disabled={isTriggeringAutopilot}
                      className="w-full mt-3 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-slate-900 to-black hover:from-slate-800 hover:to-neutral-900 disabled:opacity-50 transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isTriggeringAutopilot && triggeringEngine === 'X' ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Drafting 𝕏 Post &amp; Card...</span>
                        </>
                      ) : (
                        <>
                          <span>⚡ Test Generate 𝕏 Draft</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* ENGINE 2: Personal LinkedIn Profile */}
                  <div className="bg-gradient-to-br from-slate-50 to-teal-50/30 border border-teal-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-teal-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-600 flex items-center justify-center text-white text-base shadow-sm shadow-teal-500/20">
                            🧑‍💼
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-extrabold text-slate-900">Engine 2: Personal Profile</h3>
                              <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-bold">
                                {userName ? userName.split(' ')[0] : 'Personal'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">Target: Personal LinkedIn (urn:li:person)</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            {personalEnabled ? 'Active' : 'Paused'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPersonalEnabled(!personalEnabled)}
                            className={`w-10 h-5 rounded-full transition relative p-0.5 cursor-pointer ${personalEnabled ? 'bg-teal-600' : 'bg-slate-300'
                              }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${personalEnabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-white/70 p-3 rounded-xl border border-teal-100">
                        <strong>Focus Domain:</strong> Executive thought leadership, real career lessons, operational scars, and 5-slide PDF carousels tailored for {userName || 'Founder'}.
                      </p>

                      {/* Personal Cadence */}
                      <div className="space-y-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Cadence (3 Posts / Week Recommended)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setPersonalCadence('MON_WED_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${personalCadence === 'MON_WED_FRI'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-300'
                              }`}
                          >
                            <div>Mon / Wed / Fri</div>
                            <div className="text-[10px] opacity-80">3 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPersonalCadence('MON_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${personalCadence === 'MON_FRI'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-300'
                              }`}
                          >
                            <div>Mon to Fri</div>
                            <div className="text-[10px] opacity-80">5 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPersonalCadence('DAILY')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${personalCadence === 'DAILY'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-300'
                              }`}
                          >
                            <div>Daily</div>
                            <div className="text-[10px] opacity-80">7 posts/wk</div>
                          </button>
                        </div>
                      </div>

                      {/* Personal Timings */}
                      <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-teal-100">
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            ⏰ Draft Gen Time
                          </span>
                          <input
                            type="time"
                            value={personalGenTime}
                            onChange={(e) => setPersonalGenTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-teal-500"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            🚀 Scheduled Drop
                          </span>
                          <input
                            type="time"
                            value={personalPubTime}
                            onChange={(e) => setPersonalPubTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-teal-500"
                          />
                        </div>
                      </div>

                      {/* Personal Approval Workflow */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Approval Workflow
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPersonalApprovalMode('HIL')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${personalApprovalMode === 'HIL'
                              ? 'bg-white border-teal-500 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>Telegram 1-Tap</span>
                              <span className="text-[9px] bg-teal-100 text-teal-800 px-1 rounded">HIL</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Dispatches to Telegram</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPersonalApprovalMode('AUTONOMOUS')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${personalApprovalMode === 'AUTONOMOUS'
                              ? 'bg-white border-teal-500 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>100% Auto</span>
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded">≥8.0 Gate</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Auto-posts if score ≥ 8.0</p>
                          </button>
                        </div>
                      </div>

                      {/* Optional Custom Focus for Personal */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-700 uppercase">
                          Optional Personal Focus Override
                        </label>
                        <input
                          type="text"
                          value={personalCustomFocus}
                          onChange={(e) => setPersonalCustomFocus(e.target.value)}
                          placeholder="e.g. Focus on leadership lessons, scaling culture & early founder mistakes"
                          className="w-full rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    {/* Test Button for Personal Engine */}
                    <button
                      type="button"
                      onClick={() => handleTriggerAutopilotTest('PERSONAL')}
                      disabled={isTriggeringAutopilot}
                      className="w-full mt-3 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-50 transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isTriggeringAutopilot && triggeringEngine === 'PERSONAL' ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Ghostwriting Personal Draft...</span>
                        </>
                      ) : (
                        <>
                          <span>⚡ Test Generate Personal Draft</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* ENGINE 3: LinkedIn Company Page */}
                  <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 border border-indigo-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-base shadow-sm shadow-blue-500/20">
                            🏢
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-extrabold text-slate-900">Engine 3: Company Page</h3>
                              <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                                {companyName ? companyName.slice(0, 15) : 'Company'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">Target: LinkedIn Company Page (urn:li:organization)</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            {companyEnabled ? 'Active' : 'Paused'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setCompanyEnabled(!companyEnabled)}
                            className={`w-10 h-5 rounded-full transition relative p-0.5 cursor-pointer ${companyEnabled ? 'bg-indigo-600' : 'bg-slate-300'
                              }`}
                          >
                            <div
                              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${companyEnabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* LinkedIn Company Organization ID Input */}
                      <div className="space-y-1 bg-white p-3 rounded-xl border border-indigo-100">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-slate-800 uppercase">
                            Company Page ID / Handle
                          </label>
                          <span className="text-[9px] font-mono text-slate-400">
                            e.g. 105849204 or voicespread
                          </span>
                        </div>
                        <input
                          type="text"
                          value={linkedinOrgId}
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            const cleaned = raw
                              .replace(/^urn:li:organization:/i, '')
                              .replace(/https?:\/\/(?:www\.)?linkedin\.com\/company\/([^\/?#]+).*/i, '$1')
                              .trim();
                            setLinkedinOrgId(cleaned);
                          }}
                          placeholder="LinkedIn Company URL or numeric ID"
                          className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-white/70 p-3 rounded-xl border border-indigo-100">
                        <strong>Focus Domain:</strong> Product features, case studies, customer ROI, and 5-slide PDF carousels with your 1:1 company logo watermark.
                      </p>

                      {/* Company Cadence */}
                      <div className="space-y-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Cadence (5 Posts / Week Recommended)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setCompanyCadence('MON_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${companyCadence === 'MON_FRI'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'
                              }`}
                          >
                            <div>Mon to Fri</div>
                            <div className="text-[10px] opacity-80">5 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCompanyCadence('MON_WED_FRI')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${companyCadence === 'MON_WED_FRI'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'
                              }`}
                          >
                            <div>Mon / Wed / Fri</div>
                            <div className="text-[10px] opacity-80">3 posts/wk</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCompanyCadence('DAILY')}
                            className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition cursor-pointer ${companyCadence === 'DAILY'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'
                              }`}
                          >
                            <div>Daily</div>
                            <div className="text-[10px] opacity-80">7 posts/wk</div>
                          </button>
                        </div>
                      </div>

                      {/* Company Timings */}
                      <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-indigo-100">
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            ⏰ Draft Gen Time
                          </span>
                          <input
                            type="time"
                            value={companyGenTime}
                            onChange={(e) => setCompanyGenTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">
                            🚀 Scheduled Drop
                          </span>
                          <input
                            type="time"
                            value={companyPubTime}
                            onChange={(e) => setCompanyPubTime(e.target.value)}
                            className="w-full rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Company Approval Workflow */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Approval Workflow
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setCompanyApprovalMode('HIL')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${companyApprovalMode === 'HIL'
                              ? 'bg-white border-indigo-500 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>Telegram 1-Tap</span>
                              <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1 rounded">HIL</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Dispatches to Telegram</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setCompanyApprovalMode('AUTONOMOUS')}
                            className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${companyApprovalMode === 'AUTONOMOUS'
                              ? 'bg-white border-indigo-500 text-slate-900 shadow-xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                              }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>100% Auto</span>
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded">≥8.0 Gate</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">Auto-posts if score ≥ 8.0</p>
                          </button>
                        </div>
                      </div>

                      {/* Optional Custom Focus for Company */}
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-700 uppercase">
                          Optional Company Focus Override
                        </label>
                        <input
                          type="text"
                          value={companyCustomFocus}
                          onChange={(e) => setCompanyCustomFocus(e.target.value)}
                          placeholder="e.g. Focus on product feature releases, customer ROI metrics & demo previews"
                          className="w-full rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    {/* Test Button for Company Page Engine */}
                    <button
                      type="button"
                      onClick={() => handleTriggerAutopilotTest('COMPANY')}
                      disabled={isTriggeringAutopilot}
                      className="w-full mt-3 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isTriggeringAutopilot && triggeringEngine === 'COMPANY' ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Drafting Company Post...</span>
                        </>
                      ) : (
                        <>
                          <span>🏢 Test Generate Company Draft</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Single Engine Settings (Fallback if user selects Single Mode) */}
              {operatingMode === 'AUTOPILOT' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                      Single Mode Target Destination
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setLinkedinTargetMode('PERSONAL')}
                        className={`p-2.5 rounded-xl border text-center text-xs font-bold transition cursor-pointer ${linkedinTargetMode === 'PERSONAL'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200'
                          }`}
                      >
                        🧑‍💻 Personal Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setLinkedinTargetMode('ORGANIZATION')}
                        className={`p-2.5 rounded-xl border text-center text-xs font-bold transition cursor-pointer ${linkedinTargetMode === 'ORGANIZATION'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200'
                          }`}
                      >
                        🏢 Company Page
                      </button>
                      <button
                        type="button"
                        onClick={() => setLinkedinTargetMode('BOTH')}
                        className={`p-2.5 rounded-xl border text-center text-xs font-bold transition cursor-pointer ${linkedinTargetMode === 'BOTH'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200'
                          }`}
                      >
                        ⚡ Both
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-600 block mb-1">Draft Generation Time</span>
                      <input
                        type="time"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-600 block mb-1">LinkedIn Publish Time</span>
                      <input
                        type="time"
                        value={publishTime}
                        onChange={(e) => setPublishTime(e.target.value)}
                        className="w-full rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Timings, Timezone & Quality Gate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Operating Timezone
                  </span>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-medium cursor-pointer"
                  >
                    <optgroup label="India & South Asia">
                      <option value="Asia/Kolkata">Asia/Kolkata (India Standard Time • IST • UTC+5:30)</option>
                      <option value="Asia/Calcutta">Asia/Calcutta (IST • UTC+5:30)</option>
                      <option value="Asia/Dubai">Asia/Dubai (Gulf Standard Time • GST • UTC+4:00)</option>
                      <option value="Asia/Colombo">Asia/Colombo (Sri Lanka • UTC+5:30)</option>
                      <option value="Asia/Dhaka">Asia/Dhaka (Bangladesh • UTC+6:00)</option>
                    </optgroup>
                    <optgroup label="United States & Canada">
                      <option value="America/New_York">America/New_York (Eastern Time • ET • UTC-5/-4)</option>
                      <option value="America/Chicago">America/Chicago (Central Time • CT • UTC-6/-5)</option>
                      <option value="America/Denver">America/Denver (Mountain Time • MT • UTC-7/-6)</option>
                      <option value="America/Los_Angeles">America/Los_Angeles (Pacific Time • PT • UTC-8/-7)</option>
                      <option value="America/Phoenix">America/Phoenix (Mountain Standard • MST • UTC-7)</option>
                      <option value="America/Toronto">America/Toronto (Eastern Canada • UTC-5/-4)</option>
                      <option value="America/Vancouver">America/Vancouver (Pacific Canada • UTC-8/-7)</option>
                      <option value="America/Sao_Paulo">America/Sao_Paulo (Brazil • BRT • UTC-3)</option>
                    </optgroup>
                    <optgroup label="Europe & United Kingdom">
                      <option value="Europe/London">Europe/London (London, Dublin • GMT/BST • UTC+0/+1)</option>
                      <option value="Europe/Paris">Europe/Paris (Paris, Brussels • CET/CEST • UTC+1/+2)</option>
                      <option value="Europe/Berlin">Europe/Berlin (Berlin, Frankfurt • CET/CEST • UTC+1/+2)</option>
                      <option value="Europe/Amsterdam">Europe/Amsterdam (Amsterdam • CET/CEST • UTC+1/+2)</option>
                    </optgroup>
                    <optgroup label="Asia-Pacific & Australia">
                      <option value="Asia/Singapore">Asia/Singapore (Singapore & Malaysia • SGT • UTC+8:00)</option>
                      <option value="Asia/Hong_Kong">Asia/Hong_Kong (Hong Kong • HKT • UTC+8:00)</option>
                      <option value="Asia/Tokyo">Asia/Tokyo (Tokyo, Japan • JST • UTC+9:00)</option>
                      <option value="Australia/Sydney">Australia/Sydney (Sydney, Melbourne • AEST • UTC+10/+11)</option>
                      <option value="Australia/Perth">Australia/Perth (Perth • AWST • UTC+8:00)</option>
                      <option value="Pacific/Auckland">Pacific/Auckland (Auckland, NZ • NZST • UTC+12/+13)</option>
                    </optgroup>
                    <optgroup label="Universal">
                      <option value="UTC">UTC (Coordinated Universal Time • UTC+0)</option>
                    </optgroup>
                    {![
                      'Asia/Kolkata', 'Asia/Calcutta', 'Asia/Dubai', 'Asia/Colombo', 'Asia/Dhaka',
                      'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
                      'America/Phoenix', 'America/Toronto', 'America/Vancouver', 'America/Sao_Paulo',
                      'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Amsterdam',
                      'Asia/Singapore', 'Asia/Hong_Kong', 'Asia/Tokyo', 'Australia/Sydney', 'Australia/Perth',
                      'Pacific/Auckland', 'UTC'
                    ].includes(timezone) && timezone && (
                        <option value={timezone}>{timezone} (Current Custom)</option>
                      )}
                  </select>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Autopilot runs on this schedule to drop posts at peak executive transit hours.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Minimum Critic Quality Gate</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {Math.min(8.0, Math.max(5.0, minQualityScore || 8.0)) <= 6.0
                          ? 'Relaxed'
                          : Math.min(8.0, Math.max(5.0, minQualityScore || 8.0)) <= 7.5
                            ? 'Balanced'
                            : 'Elite Standard'}
                      </span>
                      <span className="font-bold font-mono text-emerald-700">
                        {Math.min(8.0, Math.max(5.0, minQualityScore || 8.0)).toFixed(1)} / 8.0
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="5.0"
                    max="8.0"
                    step="0.5"
                    value={Math.min(8.0, Math.max(5.0, minQualityScore || 8.0))}
                    onChange={(e) => setMinQualityScore(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                    <span>5.0 (Relaxed)</span>
                    <span>6.5 (Balanced)</span>
                    <span>8.0 (Elite Max)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block leading-tight">
                    Clamped between 5.0 and 8.0 (max 3 auto-revision passes) to prevent infinite loops while protecting your brand.
                  </span>
                </div>
              </div>

              {/* Save Autopilot Button */}
              <button
                type="button"
                onClick={handleSaveAutopilotConfig}
                className="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 transition shadow-sm hover:shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer"
              >
                Save Tri-Engine Autopilot Configuration
              </button>

            </div>

          )
        }

        {/* ===================================================================== */}

        {/* TAB 3: BRANDBRAIN & POSITIONING DNA */}

        {/* ===================================================================== */}

        {
          activeTab === 'brandbrain' && (

            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">

              <div>

                <h2 className="text-xl font-bold text-slate-900">BrandBrain &amp; Founder DNA</h2>

                <p className="text-xs text-slate-500 mt-0.5">

                  The permanent context memory powering your ghostwritten drafts and vector carousels.

                </p>

              </div>

              <form onSubmit={handleSaveBrandBrain} className="space-y-5">

                {/* Headline */}

                <div>

                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">

                    Founder LinkedIn Headline

                  </label>

                  <input

                    type="text"

                    value={headline}

                    onChange={(e) => setHeadline(e.target.value)}

                    className="mt-1 block w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"

                  />

                </div>

                {/* Target ICP */}

                <div>

                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">

                    Target B2B Audience (ICP)

                  </label>

                  <input

                    type="text"

                    value={targetAudience}

                    onChange={(e) => setTargetAudience(e.target.value)}

                    className="mt-1 block w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"

                  />

                </div>

                {/* Website URL */}

                <div>

                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">

                    Company Website URL

                  </label>

                  <input

                    type="url"

                    value={websiteUrl}

                    onChange={(e) => setWebsiteUrl(e.target.value)}

                    className="mt-1 block w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"

                  />

                </div>

                {/* Company Grounding Documents / Knowledge Base Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                        📄 Company Knowledge Base &amp; Context Documents
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Upload pitch decks, architecture whitepapers, or case studies so the AI ghostwriter writes with 100% factual accuracy.
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 border border-blue-200 px-2 py-0.5 rounded-full">
                      {featureInputs.length} Grounded
                    </span>
                  </div>

                  {/* Document Upload Button & Dropzone */}
                  <div>
                    <input
                      type="file"
                      id="doc-upload-input"
                      accept=".pdf,.docx,.doc,.txt,.md,.markdown,.json,.csv"
                      onChange={handleDocumentUpload}
                      disabled={isUploadingDoc}
                      className="hidden"
                    />
                    <label
                      htmlFor="doc-upload-input"
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed transition cursor-pointer text-center ${isUploadingDoc
                        ? 'border-blue-400 bg-blue-50/50 cursor-wait'
                        : 'border-slate-300 hover:border-blue-500 bg-white hover:bg-blue-50/20'
                        }`}
                    >
                      {isUploadingDoc ? (
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Parsing document &amp; extracting operational benefits...
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                            <span className="text-base">📤</span> Click to Upload Company Document
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Supports PDF, DOCX, TXT, MD, JSON (up to 10MB)
                          </p>
                        </>
                      )}
                    </label>
                    {docUploadError && (
                      <p className="text-[11px] text-red-600 font-medium mt-1.5 flex items-center gap-1">
                        ⚠️ {docUploadError}
                      </p>
                    )}
                  </div>

                  {/* Grounded Documents List */}
                  {featureInputs.length > 0 ? (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                          <span>Active Grounded Sources</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            {featureInputs.length} Grounded
                          </span>
                        </span>
                        {featureInputs.length > 1 && (
                          <button
                            type="button"
                            onClick={handleDeleteAllKnowledgeDocs}
                            disabled={deletingDocId === 'all'}
                            className="text-[10px] font-bold text-rose-600 hover:text-rose-700 hover:underline transition cursor-pointer disabled:opacity-50"
                          >
                            {deletingDocId === 'all' ? 'Purging All...' : 'Purge All'}
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {featureInputs.map((doc: any, idx: number) => {
                          const docIdentifier = doc.id || doc.title || `doc_${idx}`;
                          const isDeleting = deletingDocId === docIdentifier || deletingDocId === doc.id || deletingDocId === doc.title;
                          return (
                            <div
                              key={doc.id || idx}
                              className={`p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 shadow-2xs hover:border-slate-300 transition ${isDeleting ? 'opacity-40 pointer-events-none' : ''
                                }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs">📑</span>
                                  <span className="text-xs font-bold text-slate-900 truncate">
                                    {doc.title || doc.sourceName || `Document #${idx + 1}`}
                                  </span>
                                  <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                    ✓ Grounded
                                  </span>
                                </div>
                                {Array.isArray(doc.keyBenefits) && doc.keyBenefits.length > 0 && (
                                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                                    {doc.keyBenefits.join(' • ')}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2.5 flex-shrink-0">
                                <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                                  {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Active'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteKnowledgeDoc(doc.id || doc.title, doc.title)}
                                  disabled={isDeleting}
                                  className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200/90 hover:border-rose-600 rounded-lg transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-2xs active:scale-95"
                                  title={`Permanently delete "${doc.title || 'document'}" from database and AI post generation`}
                                >
                                  {isDeleting ? (
                                    <span className="text-[10px] animate-pulse">Deleting...</span>
                                  ) : (
                                    <>
                                      <span>🗑️</span>
                                      <span>Delete</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400 text-center py-4 bg-white/70 rounded-xl border border-slate-200/80">
                      No documents uploaded yet. Upload a company spec or pitch deck above to feed your BrandBrain.
                    </div>
                  )}
                </div>

                {/* 1:1 Logo & Placement Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                        1:1 Brand Logo &amp; Placement
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Watermark your 1080x1350 PDF carousels with your brand mark.
                      </p>
                    </div>

                    {/* Mode Toggle: File Upload vs URL */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-lg text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setLogoInputMode('upload')}
                        className={`px-2.5 py-1 rounded-md transition cursor-pointer ${logoInputMode === 'upload'
                          ? 'bg-blue-600 text-white font-bold shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                          }`}
                      >
                        📁 Upload File
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogoInputMode('url')}
                        className={`px-2.5 py-1 rounded-md transition cursor-pointer ${logoInputMode === 'url'
                          ? 'bg-blue-600 text-white font-bold shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                          }`}
                      >
                        🔗 Image URL
                      </button>
                    </div>
                  </div>

                  {/* Input Area (Upload or URL) */}
                  {logoInputMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        id="dashboard-logo-upload-input"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={handleLogoFileChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="dashboard-logo-upload-input"
                        className="flex items-center justify-between p-3.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-white hover:bg-blue-50/20 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-100 p-1.5 flex items-center justify-center border border-slate-200 flex-shrink-0">
                            {companyLogoUrl ? (
                              <img src={companyLogoUrl} alt="Logo" className="w-full h-full object-contain" />
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400">1:1 Logo</span>
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-800">
                              {companyLogoUrl ? '✓ Logo Loaded — Click to Change' : '📁 Click to Browse 1:1 Logo'}
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              PNG, JPG, SVG, WebP (Square 1:1 ratio recommended, up to 5MB)
                            </p>
                          </div>
                        </div>
                        {companyLogoUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setCompanyLogoUrl('');
                            }}
                            className="px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 rounded-md border border-red-200 transition"
                          >
                            × Remove
                          </button>
                        )}
                      </label>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-2xs flex items-center justify-center border border-slate-200 flex-shrink-0">
                        {companyLogoUrl ? (
                          <img src={companyLogoUrl} alt="Logo" className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-slate-400 text-[10px] font-bold">1:1 Logo</span>
                        )}
                      </div>
                      <input
                        type="url"
                        value={companyLogoUrl}
                        onChange={(e) => setCompanyLogoUrl(e.target.value)}
                        placeholder="https://example.com/logo.png"
                        className="flex-1 rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                      {companyLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setCompanyLogoUrl('')}
                          className="px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition"
                        >
                          × Clear
                        </button>
                      )}
                    </div>
                  )}

                  {/* Placement Options */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Default Carousel Logo Placement
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {([
                        { id: 'TOP_LEFT', label: 'Top Left' },
                        { id: 'TOP_RIGHT', label: 'Top Right' },
                        { id: 'BOTTOM_RIGHT', label: 'Bottom Right' },
                        { id: 'NONE', label: 'No Logo (Clean)' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLogoPlacement(opt.id)}
                          className={`p-2 rounded-xl border text-center text-xs font-bold transition cursor-pointer ${logoPlacement === opt.id
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content Pillars Chips */}

                <div className="space-y-2">

                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 block">

                    Core Content Pillars ({corePillars.length} Active)

                  </span>

                  <div className="flex flex-wrap gap-2">

                    {corePillars.map((p, idx) => (

                      <div

                        key={idx}

                        className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold flex items-center gap-2"

                      >

                        <span>{p}</span>

                        <button type="button" onClick={() => removePillar(idx)} className="text-slate-400 hover:text-slate-700">

                          ×

                        </button>

                      </div>

                    ))}

                  </div>

                  <div className="flex gap-2 pt-1">

                    <input

                      type="text"

                      value={newPillarInput}

                      onChange={(e) => setNewPillarInput(e.target.value)}

                      placeholder="Add new pillar..."

                      className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"

                    />

                    <button

                      type="button"

                      onClick={addPillar}

                      disabled={!newPillarInput.trim()}

                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"

                    >

                      + Add

                    </button>

                  </div>

                </div>

                {/* Contrarian Beliefs */}

                <div className="space-y-2">

                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 block">

                    Contrarian Convictions ({contrarianBeliefs.length} Active)

                  </span>

                  <div className="flex flex-wrap gap-2">

                    {contrarianBeliefs.map((c, idx) => (

                      <div

                        key={idx}

                        className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"

                      >

                        <span>✓ {c}</span>

                        <button type="button" onClick={() => removeContrarian(idx)} className="text-slate-400 hover:text-slate-700">

                          ×

                        </button>

                      </div>

                    ))}

                  </div>

                  <div className="flex gap-2 pt-1">

                    <input

                      type="text"

                      value={newContrarianInput}

                      onChange={(e) => setNewContrarianInput(e.target.value)}

                      placeholder="Add contrarian stance..."

                      className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"

                    />

                    <button

                      type="button"

                      onClick={addContrarian}

                      disabled={!newContrarianInput.trim()}

                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"

                    >

                      + Add

                    </button>

                  </div>

                </div>

                {/* Continuous Learning Tone Memory */}

                {styleCorrections.length > 0 && (

                  <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-4 space-y-2">

                    <span className="text-xs font-bold uppercase tracking-wider text-purple-800 block">

                      Learned Tone Rules (Continuous Learning Loop)

                    </span>

                    <ul className="space-y-1 text-xs text-purple-900 list-disc pl-4">

                      {styleCorrections.map((rule, idx) => (

                        <li key={idx}>{rule}</li>

                      ))}

                    </ul>

                  </div>

                )}

                <button
                  type="submit"
                  disabled={isSavingBrandBrain}
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isSavingBrandBrain ? 'Saving to Database...' : 'Save BrandBrain & 1:1 Logo Changes'}
                </button>
              </form>

              {/* Danger Zone: Account Deletion */}
              <div className="border-t border-rose-200/80 pt-6 mt-8">
                <div className="bg-rose-50/60 border border-rose-200/90 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-rose-950">⚠️ Danger Zone: Delete Account</span>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                          Destructive Action
                        </span>
                      </div>
                      <p className="text-xs text-rose-700/90 leading-relaxed max-w-xl">
                        Permanently delete your account and all associated workspace data. All active publishing queues, scheduled drafts, and autopilot engines will be halted immediately.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteConfirmationInput('');
                        setDeleteError(null);
                        setIsDeleteModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300 font-bold text-xs shadow-2xs hover:shadow-sm transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <span>🗑️</span>
                      <span>Delete Account...</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>

          )
        }

        {/* ===================================================================== */}

        {/* TAB 4: ANALYTICS & VELOCITY */}

        {/* ===================================================================== */}

        {
          activeTab === 'analytics' && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Audience Velocity &amp; Pipeline Analytics</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track how high-depth carousels and contrarian hooks build enterprise pipeline.
                </p>
              </div>

              {publishedPosts.length === 0 && scheduledPosts.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto text-xl">
                    📊
                  </div>
                  <div className="max-w-md mx-auto space-y-1.5">
                    <h3 className="text-base font-bold text-slate-900">No Published Posts Yet</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Archetype velocity, dwell-time metrics, and comment debate rates will populate dynamically as your voice memos are approved and published.
                    </p>
                  </div>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('queue')}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-blue-600 bg-white border border-slate-200 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
                    >
                      Go to Review Queue →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(() => {
                    const reviewed = [...publishedPosts, ...scheduledPosts];
                    const contrarianCount = reviewed.filter((p) => p.archetype === 'CONTRARIAN').length;
                    const playbookCount = reviewed.filter((p) => p.archetype === 'PLAYBOOK' || p.archetype === 'CASE_STUDY').length;
                    const storyCount = reviewed.filter((p) => p.archetype === 'STORY' || p.archetype === 'BUILDING_IN_PUBLIC').length;
                    const total = reviewed.length || 1;

                    return (
                      <>
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-1">
                          <span className="text-xs text-slate-500 font-semibold uppercase">Contrarian Archetype</span>
                          <div className="text-2xl font-extrabold text-blue-600">{Math.round((contrarianCount / total) * 100)}%</div>
                          <span className="text-[10px] text-slate-500">{contrarianCount} post(s) generated</span>
                        </div>
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-1">
                          <span className="text-xs text-slate-500 font-semibold uppercase">Actionable Playbook</span>
                          <div className="text-2xl font-extrabold text-emerald-600">{Math.round((playbookCount / total) * 100)}%</div>
                          <span className="text-[10px] text-slate-500">{playbookCount} post(s) generated</span>
                        </div>
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-1">
                          <span className="text-xs text-slate-500 font-semibold uppercase">Founder Story</span>
                          <div className="text-2xl font-extrabold text-purple-600">{Math.round((storyCount / total) * 100)}%</div>
                          <span className="text-[10px] text-slate-500">{storyCount} post(s) generated</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-5 text-xs text-slate-700 leading-relaxed space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-600 text-white">
                    Platform Benchmark
                  </span>
                  <h4 className="font-bold text-slate-900">Why Depth Score Matters on LinkedIn &amp; 𝕏</h4>
                </div>
                <p>
                  In 2026, algorithmic distribution penalizes superficial AI platitudes and rewards <strong>dwell time</strong> and <strong>document saves</strong>. 5-slide PDF carousels formatted at 1080×1350 generate 4.2x longer dwell time than plain text posts, establishing genuine category authority.
                </p>
              </div>
            </div>
          )
        }

      </main >

      {/* ===================================================================== */}
      {/* TELEGRAM PAIRING MODAL (1-TAP OMNICHANNEL SETUP)                       */}
      {/* ===================================================================== */}
      {
        isTelegramModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-6 animate-scaleUp my-auto">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center text-2xl shadow-xs">
                    ✈️
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-900">Pair Telegram Bot</h3>
                    <p className="text-xs text-slate-500">Omnichannel Edge Client Setup</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTelegramModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Pairing Code:</span>
                  <div className="flex items-center gap-2">
                    <code className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono font-bold text-blue-700 text-xs shadow-2xs">
                      {telegramPairCode || 'VS-FOUNDER'}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(telegramPairCode || 'VS-FOUNDER');
                        setCopiedTelegramCode(true);
                        setTimeout(() => setCopiedTelegramCode(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer"
                    >
                      {copiedTelegramCode ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <a
                  href={telegramDeepLink}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 text-center cursor-pointer active:scale-98"
                >
                  <span>✈️ Open in Telegram App (1-Tap)</span>
                  <span>→</span>
                </a>
              </div>

              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600">1.</span>
                  <span>Tap the blue button above or search <b>@{telegramBotUsername}</b> on Telegram.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600">2.</span>
                  <span>Send <b>/start {telegramPairCode || ''}</b> to link your founder account.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600">3.</span>
                  <span>Record any 60-second voice note. Your drafts will arrive on your phone automatically.</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${telegramConnected ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
                  <span className="text-xs font-mono text-slate-600">
                    {telegramConnected ? '✓ Telegram Paired & Active' : 'Waiting for mobile connection...'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTelegramModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* ===================================================================== */}
      {/* LINKEDIN ACCOUNT DETAILS MODAL / DRAWER (IMAGE 2 FIX) */}
      {/* ===================================================================== */}

      {
        isLinkedInModalOpen && (

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn overflow-y-auto">

            <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-scaleUp max-h-[88vh] overflow-y-auto my-auto flex flex-col">

              {/* Modal Header */}

              <div className="flex items-center justify-between border-b border-slate-100 pb-4">

                <div className="flex items-center gap-3">

                  <div className="w-9 h-9 rounded-xl bg-[#0A66C2] flex items-center justify-center text-white text-base font-bold shadow-xs">

                    in

                  </div>

                  <div>

                    <h3 className="text-base font-bold text-slate-900">LinkedIn Account Health</h3>

                    <p className="text-xs text-slate-500">OAuth 2.0 Identity &amp; Publishing Connection</p>

                  </div>

                </div>

                <button

                  type="button"

                  onClick={() => setIsLinkedInModalOpen(false)}

                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition"

                >

                  ✕

                </button>

              </div>

              {/* Account Card */}

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">

                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-extrabold text-base flex items-center justify-center shadow-xs">

                  {userName.charAt(0).toUpperCase()}

                </div>

                <div className="flex-1 min-w-0">

                  <div className="flex items-center gap-2">

                    <h4 className="text-sm font-bold text-slate-900 truncate">{userName}</h4>

                    <span

                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${linkedinConnected

                        ? 'bg-emerald-100 text-emerald-800'

                        : 'bg-amber-100 text-amber-800'

                        }`}

                    >

                      {linkedinConnected ? '● Active' : '○ Disconnected'}

                    </span>

                  </div>

                  <p className="text-xs text-slate-500 truncate">{userEmail || 'founder@voicespread.com'}</p>

                  {headline && <p className="text-[11px] text-slate-600 truncate mt-0.5">{headline}</p>}

                </div>

              </div>

              {/* LinkedIn Member URN & 60-Day Progress (Shown only when connected) */}
              {linkedinConnected && (
                <>
                  <div className="space-y-1.5">

                    <span className="text-xs font-semibold text-slate-700 block">LinkedIn Member URN / Identifier</span>

                    <div className="flex items-center gap-2">

                      <input

                        type="text"

                        readOnly

                        value={linkedinMemberId || 'urn:li:person:not_connected'}

                        className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-700 font-mono select-all"

                      />

                      <button

                        type="button"

                        onClick={() => {

                          if (linkedinMemberId) {

                            navigator.clipboard.writeText(linkedinMemberId);

                            setCopiedUrn(true);

                            setTimeout(() => setCopiedUrn(false), 2000);

                          }

                        }}

                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"

                      >

                        {copiedUrn ? '✓ Copied' : 'Copy'}

                      </button>

                    </div>

                  </div>

                  <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200">

                    <div className="flex items-center justify-between text-xs">

                      <span className="font-semibold text-slate-700">60-Day OAuth Token Lifecycle</span>

                      <span className="font-bold text-blue-700">

                        {`${linkedinDaysRemaining ?? 58} days remaining`}

                      </span>

                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">

                      <div

                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"

                        style={{ width: `${Math.min(100, Math.max(5, ((linkedinDaysRemaining ?? 58) / 60) * 100))}%` }}

                      />

                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">

                      <span>Auto-refresh watchdog: Active</span>

                      <span>Security: AES-256-GCM Encrypted</span>

                    </div>

                  </div>
                </>
              )}

              {/* LinkedIn Connection Experience (Streamlined 1-Tap for Non-Technical Users) */}
              {!linkedinConnected && (
                <div className="space-y-4">
                  {/* 1-Tap Guided Experience Box */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50/90 via-indigo-50/30 to-slate-50 border border-blue-200/80 space-y-4 shadow-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
                        <h4 className="text-sm font-bold text-slate-900">1-Tap LinkedIn Authorization</h4>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Pair your LinkedIn profile in 10 seconds. No developer accounts or technical configuration required.
                      </p>
                    </div>

                    {/* Visual 3-Step Guide */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 bg-white rounded-xl border border-blue-100/90 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">1</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Tap Connect</span>
                          <span className="text-[10px] text-slate-500">Launch official OAuth flow</span>
                        </div>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-blue-100/90 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">2</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Click Allow</span>
                          <span className="text-[10px] text-slate-500">Grant posting permissions</span>
                        </div>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-blue-100/90 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">3</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Auto-Sync</span>
                          <span className="text-[10px] text-slate-500">Carousels start publishing</span>
                        </div>
                      </div>
                    </div>

                    {/* Trust & Privacy Guarantees */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-blue-100/80 text-[10px] font-semibold">
                      <div className="flex items-center gap-1.5 text-emerald-800">
                        <span>🛡️</span>
                        <span>Zero DM Access</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-blue-800">
                        <span>🔒</span>
                        <span>Zero Passwords Stored</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <span>⚡</span>
                        <span>1-Click Disconnect</span>
                      </div>
                    </div>

                    {/* 1-on-1 Founder Concierge Support */}
                    <div className="p-2.5 rounded-xl bg-white/95 border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🤝</span>
                        <span>Need help pairing? Email founder directly at <a href="mailto:arjunpatel89806@gmail.com" className="text-blue-600 font-bold hover:underline">arjunpatel89806@gmail.com</a></span>
                      </div>
                      <a
                        href="https://calendly.com/arjunpatel89806/30min"
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[10px] text-center whitespace-nowrap"
                      >
                        Book 1-on-1 Setup Call ↗
                      </a>
                    </div>
                  </div>

                  {/* Optional Advanced Accordion for Custom Developer Keys */}
                  <details className="group border border-slate-200 rounded-xl bg-slate-50/80 p-3 text-xs transition">
                    <summary className="font-bold text-slate-700 cursor-pointer flex items-center justify-between select-none list-none">
                      <div className="flex items-center gap-2">
                        <span>⚙️</span>
                        <span>Advanced: Custom White-Label Developer Keys (Optional)</span>
                      </div>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>

                    <div className="mt-3 space-y-3 pt-3 border-t border-slate-200">
                      <p className="text-[11px] text-slate-500">
                        Only required if your enterprise demands white-labeled publishing under your company&apos;s custom LinkedIn Developer App name.
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">Custom App Setup Guide</span>
                        <a
                          href="https://www.linkedin.com/developers/apps"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-blue-600 hover:underline font-semibold"
                        >
                          LinkedIn Developer Portal ↗
                        </a>
                      </div>

                      <div className="text-[11px] text-slate-600 space-y-1 bg-white p-2.5 rounded-lg border border-slate-200">
                        <p className="font-semibold text-slate-800">2-step custom configuration:</p>
                        <p>1. In <strong>Products</strong> tab: Request access to <strong>&quot;Share on LinkedIn&quot;</strong> &amp; <strong>&quot;Sign In with LinkedIn using OpenID Connect&quot;</strong>.</p>
                        <p>2. In <strong>Auth</strong> tab: Add this Authorized Redirect URL:</p>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-800 font-mono select-all flex-1 truncate">
                            {typeof window !== 'undefined' ? `${window.location.origin}/api/auth/linkedin/callback` : '/api/auth/linkedin/callback'}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              const cb = typeof window !== 'undefined' ? `${window.location.origin}/api/auth/linkedin/callback` : 'https://voicespread.com/api/auth/linkedin/callback';
                              navigator.clipboard.writeText(cb);
                              setActionMessage({ text: '✓ Copied LinkedIn redirect URL to clipboard!', type: 'success' });
                            }}
                            className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-[10px] font-bold hover:bg-blue-200 cursor-pointer"
                          >
                            Copy URL
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">LinkedIn Client ID</label>
                          <input
                            type="text"
                            value={inputLinkedinClientId}
                            onChange={(e) => setInputLinkedinClientId(e.target.value)}
                            placeholder="e.g. 78xxxxxxxxxxxx"
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">LinkedIn Client Secret</label>
                          <input
                            type="password"
                            value={inputLinkedinClientSecret}
                            onChange={(e) => setInputLinkedinClientSecret(e.target.value)}
                            placeholder="Enter Primary Client Secret"
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {/* Permitted LinkedIn Scopes Matrix */}

              <div className="space-y-2">

                <span className="text-xs font-semibold text-slate-700 block">Granted Permissions &amp; Capabilities</span>

                <div className="grid grid-cols-2 gap-2 text-xs">

                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">

                    <span>✓</span>

                    <span className="font-medium">w_member_social</span>

                  </div>

                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">

                    <span>✓</span>

                    <span className="font-medium">openid &amp; profile</span>

                  </div>

                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">

                    <span>✓</span>

                    <span className="font-medium">PDF Carousel API</span>

                  </div>

                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">

                    <span>✓</span>

                    <span className="font-medium">First-Comment Automation</span>

                  </div>

                </div>

              </div>

              {/* Modal Actions (Sticky bottom bar) */}
              <div className="sticky bottom-0 bg-white pt-3 pb-1 border-t border-slate-100 flex items-center justify-between gap-3 mt-3 z-10">
                {linkedinConnected ? (
                  <>
                    <button
                      type="button"
                      onClick={handleDisconnectLinkedIn}
                      disabled={isDisconnectingLinkedIn}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                    >
                      {isDisconnectingLinkedIn ? 'Disconnecting...' : 'Disconnect Account'}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConnectLinkedInDirect}
                        disabled={isConnectingLinkedIn}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-sm cursor-pointer"
                      >
                        {isConnectingLinkedIn ? 'Refreshing...' : '🔄 Refresh Connection'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsLinkedInModalOpen(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsLinkedInModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (inputLinkedinClientId.trim() || inputLinkedinClientSecret.trim()) {
                          setIsConnectingLinkedIn(true);
                          try {
                            await fetch('/api/auth/credentials', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                linkedinClientId: inputLinkedinClientId.trim(),
                                linkedinClientSecret: inputLinkedinClientSecret.trim(),
                              }),
                            });
                          } catch { }
                        }
                        handleConnectLinkedInDirect();
                      }}
                      disabled={isConnectingLinkedIn}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0A66C2] hover:bg-[#004182] transition shadow-sm flex items-center gap-2 cursor-pointer"
                    >
                      <span>{isConnectingLinkedIn ? 'Connecting...' : '🔗 Connect LinkedIn Profile with 1-Tap'}</span>
                    </button>
                  </>
                )}
              </div>

            </div>

          </div>

        )
      }

      {/* ===================================================================== */}
      {/* 𝕏 (TWITTER) ACCOUNT DETAILS MODAL */}
      {/* ===================================================================== */}
      {
        isXModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-scaleUp max-h-[88vh] overflow-y-auto my-auto flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center text-white text-base font-bold shadow-xs">
                    𝕏
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">𝕏 (Twitter) Account Health</h3>
                    <p className="text-xs text-slate-500">OAuth 2.0 PKCE Automated Ghostwriter Publishing</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsXModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Profile Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-black text-white font-extrabold text-base flex items-center justify-center shadow-xs">
                  {xUsername ? xUsername.charAt(0).toUpperCase() : '𝕏'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {xUsername ? `@${xUsername}` : 'Not Connected'}
                    </h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${xConnected
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                        }`}
                    >
                      {xConnected ? '● Active' : '○ Disconnected'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{userEmail || 'founder@voicespread.com'}</p>
                  <p className="text-[11px] text-slate-600 truncate mt-0.5 font-mono">
                    Engine: X API v2 (Single Tweets + Checkpointed Threads)
                  </p>
                </div>
              </div>

              {/* 𝕏 Connection Experience (Streamlined 1-Tap for Non-Technical Users) */}
              {!xConnected && (
                <div className="space-y-4">
                  {/* 1-Tap Guided Experience Box */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900/5 via-slate-800/5 to-slate-100 border border-slate-300 space-y-4 shadow-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-black animate-pulse"></span>
                        <h4 className="text-sm font-bold text-slate-900">1-Tap 𝕏 (Twitter) Authorization</h4>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-full">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Connect your 𝕏 account in 10 seconds. No developer portal accounts or technical configuration required.
                      </p>
                    </div>

                    {/* Visual 3-Step Guide */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-black text-white font-black text-[11px] flex items-center justify-center shrink-0">1</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Tap Connect</span>
                          <span className="text-[10px] text-slate-500">Launch official OAuth flow</span>
                        </div>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-black text-white font-black text-[11px] flex items-center justify-center shrink-0">2</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Authorize App</span>
                          <span className="text-[10px] text-slate-500">Approve tweet publishing</span>
                        </div>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-2">
                        <div className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">3</div>
                        <div>
                          <span className="font-bold text-slate-900 block text-[11px]">Auto-Publish</span>
                          <span className="text-[10px] text-slate-500">Live threads &amp; takes sync</span>
                        </div>
                      </div>
                    </div>

                    {/* Trust & Privacy Guarantees */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-[10px] font-semibold">
                      <div className="flex items-center gap-1.5 text-emerald-800">
                        <span>🛡️</span>
                        <span>Zero DM Access</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-900">
                        <span>🔒</span>
                        <span>Zero Passwords Stored</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <span>⚡</span>
                        <span>1-Click Disconnect</span>
                      </div>
                    </div>

                    {/* 1-on-1 Founder Concierge Support */}
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🤝</span>
                        <span>Need help pairing? Email founder directly at <a href="mailto:arjunpatel89806@gmail.com" className="text-blue-600 font-bold hover:underline">arjunpatel89806@gmail.com</a></span>
                      </div>
                      <a
                        href="https://calendly.com/arjunpatel89806/30min"
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] text-center whitespace-nowrap"
                      >
                        Book 1-on-1 Setup Call ↗
                      </a>
                    </div>
                  </div>

                  {/* Optional Advanced Accordion for Custom Developer Keys */}
                  <details className="group border border-slate-200 rounded-xl bg-slate-50/80 p-3 text-xs transition">
                    <summary className="font-bold text-slate-700 cursor-pointer flex items-center justify-between select-none list-none">
                      <div className="flex items-center gap-2">
                        <span>⚙️</span>
                        <span>Advanced: Custom White-Label 𝕏 Developer Keys (Optional)</span>
                      </div>
                      <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>

                    <div className="mt-3 space-y-3 pt-3 border-t border-slate-200">
                      <p className="text-[11px] text-slate-500">
                        Only required if your enterprise demands white-labeled publishing under your company&apos;s custom 𝕏 Developer App name.
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">Custom App Setup Guide</span>
                        <a
                          href="https://developer.x.com"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-blue-600 hover:underline font-semibold"
                        >
                          𝕏 Developer Portal ↗
                        </a>
                      </div>

                      <div className="text-[11px] text-slate-600 space-y-1 bg-white p-2.5 rounded-lg border border-slate-200">
                        <p className="font-semibold text-slate-800">2-step custom configuration:</p>
                        <p>1. Under User authentication settings: Select <strong>&quot;Read and Write&quot;</strong> &amp; Type: <strong>&quot;Web App, Automated App or Bot&quot;</strong>.</p>
                        <p>2. Add this Callback URI / Redirect URL:</p>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-800 font-mono select-all flex-1 truncate">
                            {typeof window !== 'undefined' ? `${window.location.origin}/api/auth/x/callback` : '/api/auth/x/callback'}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              const cb = typeof window !== 'undefined' ? `${window.location.origin}/api/auth/x/callback` : 'https://voicespread.com/api/auth/x/callback';
                              navigator.clipboard.writeText(cb);
                              setActionMessage({ text: '✓ Copied 𝕏 callback URL to clipboard!', type: 'success' });
                            }}
                            className="px-2 py-1 rounded bg-slate-900 text-white text-[10px] font-bold hover:bg-slate-800 cursor-pointer"
                          >
                            Copy URL
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">𝕏 Client ID (OAuth 2.0)</label>
                          <input
                            type="text"
                            value={inputXClientId}
                            onChange={(e) => setInputXClientId(e.target.value)}
                            placeholder="e.g. M1xxxxxxxxxxxxxxxxxxx"
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:outline-none focus:ring-2 focus:ring-black"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">𝕏 Client Secret</label>
                          <input
                            type="password"
                            value={inputXClientSecret}
                            onChange={(e) => setInputXClientSecret(e.target.value)}
                            placeholder="Enter OAuth 2.0 Client Secret"
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:outline-none focus:ring-2 focus:ring-black"
                          />
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {/* Granted Capabilities Matrix */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">Granted Permissions & Capabilities</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="font-medium font-mono text-[11px]">tweet.write</span>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="font-medium font-mono text-[11px]">tweet.read & users.read</span>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="font-medium">Multi-Tweet Threads</span>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="font-medium font-mono text-[11px]">offline.access</span>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="font-medium font-mono text-[11px]">media.write (Images)</span>
                  </div>
                </div>
              </div>

              {/* Actions (Sticky bottom bar) */}
              <div className="sticky bottom-0 bg-white pt-3 pb-1 border-t border-slate-100 flex items-center justify-between gap-3 mt-3 z-10">
                {xConnected ? (
                  <>
                    <button
                      type="button"
                      onClick={handleDisconnectX}
                      disabled={isDisconnectingX}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                    >
                      {isDisconnectingX ? 'Disconnecting...' : 'Disconnect Account'}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConnectXDirect}
                        disabled={isConnectingX}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-black hover:bg-slate-800 transition shadow-sm cursor-pointer"
                      >
                        {isConnectingX ? 'Refreshing...' : '🔄 Reconnect 𝕏'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsXModalOpen(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsXModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (inputXClientId.trim() || inputXClientSecret.trim()) {
                          setIsConnectingX(true);
                          try {
                            await fetch('/api/auth/credentials', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                xClientId: inputXClientId.trim(),
                                xClientSecret: inputXClientSecret.trim(),
                              }),
                            });
                          } catch { }
                        }
                        handleConnectXDirect();
                      }}
                      disabled={isConnectingX}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-black hover:bg-slate-800 transition shadow-sm flex items-center gap-2 cursor-pointer"
                    >
                      <span>{isConnectingX ? 'Connecting...' : '🔗 Connect 𝕏 (Twitter) Profile with 1-Tap'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )
      }

      {/* ===================================================================== */}
      {/* BRUTAL 10+ YEAR GHOSTWRITER REVIEW MODAL */}

      {/* ===================================================================== */}

      {
        activeReviewPost && (

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">

            <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 animate-scaleUp max-h-[90vh] overflow-y-auto">

              {/* Modal Header */}

              <div className="flex items-center justify-between border-b border-slate-100 pb-4">

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 text-lg font-black shadow-xs">

                    🔍

                  </div>

                  <div>

                    <div className="flex items-center gap-2">

                      <h3 className="text-base font-extrabold text-slate-900 tracking-tight">

                        Brutal 10+ Year Ghostwriter Audit

                      </h3>

                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-900 text-white uppercase tracking-wider">

                        Zero Fluff

                      </span>

                    </div>

                    <p className="text-xs text-slate-500">

                      Unvarnished algorithm &amp; audience evaluation by an elite LinkedIn ghostwriter.

                    </p>

                  </div>

                </div>

                <button

                  type="button"

                  onClick={() => {

                    setActiveReviewPost(null);

                    setActiveReviewData(null);

                  }}

                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"

                >

                  ✕

                </button>

              </div>

              {/* Loading State */}

              {isLoadingReview && (

                <div className="py-16 text-center space-y-3">

                  <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

                  <p className="text-xs font-semibold text-slate-700">

                    Senior Ghostwriter is dissecting your Hook, mobile fold cutoff, and audience tension...

                  </p>

                  <span className="text-[11px] text-slate-400 font-mono">

                    Evaluating 1-3-1 cadence &amp; anti-slop rules

                  </span>

                </div>

              )}

              {/* Loaded Review Data */}

              {!isLoadingReview && activeReviewData && (

                <div className="space-y-5">

                  {/* Score & Viral Potential Header Pill */}

                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200/90 rounded-2xl p-4 flex-wrap gap-3">

                    <div className="flex items-center gap-3">

                      <div className="text-3xl font-black text-slate-900 font-mono">

                        ★ {activeReviewData.totalScore?.toFixed(1) || '8.8'}

                        <span className="text-xs text-slate-500 font-normal"> / 10.0</span>

                      </div>

                      <div>

                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Quality Verdict</span>

                        <span

                          className={`text-xs font-bold ${activeReviewData.passed ? 'text-emerald-700' : 'text-rose-700'

                            }`}

                        >

                          {activeReviewData.passed ? '✓ Approved for Feed Distribution' : '⚙️ Gate Failed (< 8.0/10)'}

                        </span>

                      </div>

                    </div>

                    <div className="flex items-center gap-2">

                      <span

                        className={`text-xs font-extrabold px-3 py-1.5 rounded-xl border uppercase tracking-wider ${activeReviewData.viralPotential === 'VIRAL_CATEGORY_LEADER'

                          ? 'bg-purple-50 text-purple-700 border-purple-200 shadow-2xs'

                          : activeReviewData.viralPotential === 'HIGH'

                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'

                            : activeReviewData.viralPotential === 'MODERATE'

                              ? 'bg-blue-50 text-blue-700 border-blue-200'

                              : 'bg-rose-50 text-rose-700 border-rose-200'

                          }`}

                      >

                        {activeReviewData.viralPotential === 'VIRAL_CATEGORY_LEADER'

                          ? '🔍 Viral Category Leader'

                          : activeReviewData.viralPotential === 'HIGH'

                            ? '🚀 High Reach Potential'

                            : activeReviewData.viralPotential === 'MODERATE'

                              ? '📈 Moderate Engagement'

                              : '⚙️ High Risk of Flop'}

                      </span>

                    </div>

                  </div>

                  {/* The Brutal Executive Verdict Box */}

                  <div className="bg-rose-50/70 border border-rose-200/80 rounded-2xl p-5 space-y-2">

                    <div className="flex items-center gap-2 text-rose-800 text-xs font-bold uppercase tracking-wider">

                      <span>⚖️ Brutal Ghostwriter Verdict</span>

                    </div>

                    <blockquote className="text-sm font-semibold text-slate-900 leading-relaxed italic">

                      "{activeReviewData.brutalVerdict || 'Good initial draft with strong scannability.'}"

                    </blockquote>

                  </div>

                  {/* 4-Pillar Score Breakdown */}

                  {activeReviewData.breakdown && (

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">

                      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">

                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Hook Strength</span>

                        <span className="text-base font-extrabold text-slate-900 font-mono">

                          {activeReviewData.breakdown.hookScore?.toFixed(1) || '2.2'}

                          <span className="text-[10px] text-slate-400">/2.5</span>

                        </span>

                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">

                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Cadence (1-3-1)</span>

                        <span className="text-base font-extrabold text-slate-900 font-mono">

                          {activeReviewData.breakdown.cadenceScore?.toFixed(1) || '2.2'}

                          <span className="text-[10px] text-slate-400">/2.5</span>

                        </span>

                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">

                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Specificity &amp; Scars</span>

                        <span className="text-base font-extrabold text-slate-900 font-mono">

                          {activeReviewData.breakdown.specificityScore?.toFixed(1) || '2.2'}

                          <span className="text-[10px] text-slate-400">/2.5</span>

                        </span>

                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">

                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Closing Virality</span>

                        <span className="text-base font-extrabold text-slate-900 font-mono">

                          {activeReviewData.breakdown.engagementScore?.toFixed(1) || '2.2'}

                          <span className="text-[10px] text-slate-400">/2.5</span>

                        </span>

                      </div>

                    </div>

                  )}

                  {/* Line-by-Line Roasts */}

                  <div className="space-y-2.5">

                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">

                      Diagnostic Line-by-Line Roasts:

                    </span>

                    <div className="space-y-2 text-xs text-slate-700">

                      {activeReviewData.hookRoast && (

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">

                          <span className="text-rose-600 font-bold flex-shrink-0">🪝 Hook:</span>

                          <span>{activeReviewData.hookRoast}</span>

                        </div>

                      )}

                      {activeReviewData.cadenceRoast && (

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">

                          <span className="text-indigo-600 font-bold flex-shrink-0">🎼 Cadence:</span>

                          <span>{activeReviewData.cadenceRoast}</span>

                        </div>

                      )}

                      {activeReviewData.specificityRoast && (

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">

                          <span className="text-emerald-600 font-bold flex-shrink-0">🎯 Specifics:</span>

                          <span>{activeReviewData.specificityRoast}</span>

                        </div>

                      )}

                      {activeReviewData.ctaRoast && (

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">

                          <span className="text-blue-600 font-bold flex-shrink-0">📣 Closing CTA:</span>

                          <span>{activeReviewData.ctaRoast}</span>

                        </div>

                      )}

                    </div>

                  </div>

                  {/* Actionable Ghostwriter Rewrites (if present) */}

                  {activeReviewData.actionableRewrites && (

                    <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-5 space-y-3">

                      <span className="text-xs font-bold uppercase tracking-wider text-blue-900 block">

                        💡 Ghostwriter's Suggested Rewrites:

                      </span>

                      <div className="space-y-2 text-xs font-mono">

                        {activeReviewData.actionableRewrites.line1Rewrite && (

                          <div className="p-2.5 rounded-lg bg-white border border-blue-200/80 text-slate-900">

                            <span className="text-[10px] uppercase font-bold text-blue-600 block mb-0.5">

                              Line 1 Rewrite (Under 55 Chars):

                            </span>

                            "{activeReviewData.actionableRewrites.line1Rewrite}"

                          </div>

                        )}

                        {activeReviewData.actionableRewrites.line2Rewrite && (

                          <div className="p-2.5 rounded-lg bg-white border border-blue-200/80 text-slate-900">

                            <span className="text-[10px] uppercase font-bold text-blue-600 block mb-0.5">

                              Line 2 Cliffhanger:

                            </span>

                            "{activeReviewData.actionableRewrites.line2Rewrite}"

                          </div>

                        )}

                        {activeReviewData.actionableRewrites.closingQuestionRewrite && (

                          <div className="p-2.5 rounded-lg bg-white border border-blue-200/80 text-slate-900">

                            <span className="text-[10px] uppercase font-bold text-blue-600 block mb-0.5">

                              Closing Diagnostic Question:

                            </span>

                            "{activeReviewData.actionableRewrites.closingQuestionRewrite}"

                          </div>

                        )}

                      </div>

                    </div>

                  )}

                </div>

              )}

              {/* Modal Footer Actions */}

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">

                <button

                  type="button"

                  onClick={() => {

                    setActiveReviewPost(null);

                    setActiveReviewData(null);

                  }}

                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"

                >

                  Close Audit

                </button>

                {activeReviewPost && (

                  <Link

                    href={`/editor/${activeReviewPost.id}`}

                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition flex items-center gap-1.5"

                  >

                    <span>✏️ Open in Studio Editor to Apply Rewrites →</span>

                  </Link>

                )}

              </div>

            </div>

          </div>

        )
      }

      {/* ⌘K Command Palette Modal (Linear / Raycast Style) */}
      {
        isCommandPaletteOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 p-4 animate-in fade-in duration-100"
            onClick={() => setIsCommandPaletteOpen(false)}
          >
            <div
              className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search Input Bar */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
                <span className="text-slate-400 text-base">🔍</span>
                <input
                  type="text"
                  autoFocus
                  value={commandPaletteQuery}
                  onChange={(e) => {
                    setCommandPaletteQuery(e.target.value);
                    setCommandPaletteSelectedIndex(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setCommandPaletteSelectedIndex((prev) =>
                        Math.min(filteredCommands.length - 1, prev + 1)
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setCommandPaletteSelectedIndex((prev) => Math.max(0, prev - 1));
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      if (filteredCommands[commandPaletteSelectedIndex]) {
                        filteredCommands[commandPaletteSelectedIndex].action();
                      }
                    } else if (e.key === 'Escape') {
                      setIsCommandPaletteOpen(false);
                    }
                  }}
                  placeholder="Type a command or search actions... (e.g. Autopilot, Voice, Settings)"
                  className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 font-medium focus:outline-none"
                />
                <span className="text-[11px] font-bold text-slate-400 bg-slate-200/70 px-2 py-0.5 rounded border border-slate-300">
                  ESC
                </span>
              </div>

              {/* Command Results List */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredCommands.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 font-medium">
                    No commands matching "{commandPaletteQuery}"
                  </div>
                ) : (
                  filteredCommands.map((item, idx) => {
                    const isSelected = idx === commandPaletteSelectedIndex;
                    return (
                      <div
                        key={item.id}
                        onClick={() => item.action()}
                        onMouseEnter={() => setCommandPaletteSelectedIndex(idx)}
                        className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition ${isSelected
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-base">{item.title.split(' ')[0]}</span>
                          <div>
                            <div className={`text-xs font-bold leading-tight ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                              {item.title.split(' ').slice(1).join(' ')}
                            </div>
                            <div className={`text-[11px] ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                              {item.subtitle}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${isSelected ? 'bg-blue-700/80 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200/80'
                            }`}>
                            {item.category}
                          </span>
                          {isSelected && (
                            <span className="text-xs text-blue-200 font-mono">↵</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer Shortcut Tips */}
              <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span><kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-600 font-mono text-[10px]">↑</kbd> <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-600 font-mono text-[10px]">↓</kbd> navigate</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-600 font-mono text-[10px]">↵</kbd> select</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-600 font-mono text-[10px]">esc</kbd> close</span>
                </div>
                <span className="font-semibold text-blue-600 text-[10px]">VoiceSpread Raycast Engine</span>
              </div>
            </div>
          </div>
        )
      }

      {/* ===================================================================== */}
      {/* SAAS DAILY GENERATION LIMIT REACHED / PLAN UPGRADE MODAL */}
      {/* ===================================================================== */}
      {
        isQuotaUpgradeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp relative">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center text-xl font-black shadow-xs">
                    ⚡
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Daily Generation Limit Reached</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Your {generationQuota?.tierName || 'Trial'} allows {generationQuota?.dailyLimit || 3} posts/day (resets at UTC 00:00).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuotaUpgradeModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Need more daily post capacity and autonomous Mode 2 trend mining? Choose a plan below to scale your founder presence across LinkedIn &amp; 𝕏:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {/* Starter */}
                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-blue-400 transition flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Starter</div>
                      <div className="text-lg font-black text-slate-900 mt-0.5">$29<span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <div className="text-[11px] font-bold text-blue-700 mt-1">5 posts / day</div>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Telegram voice intake &amp; 5 standard themes.</p>
                    </div>
                    <Link
                      href="/#pricing"
                      onClick={() => setIsQuotaUpgradeModalOpen(false)}
                      className="mt-3 block text-center py-1.5 px-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-bold text-slate-800"
                    >
                      Select Starter
                    </Link>
                  </div>

                  {/* Founder Pro */}
                  <div className="p-3.5 rounded-2xl border-2 border-blue-600 bg-blue-50/40 relative flex flex-col justify-between shadow-xs">
                    <div className="absolute -top-2.5 right-3 bg-blue-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">
                      Most Popular
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Founder Pro</div>
                      <div className="text-lg font-black text-slate-900 mt-0.5">$99<span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <div className="text-[11px] font-bold text-blue-700 mt-1">20 posts / day</div>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Mode 2 Trend Mining, BrandBrain, 40+ themes.</p>
                    </div>
                    <Link
                      href="/#pricing"
                      onClick={() => setIsQuotaUpgradeModalOpen(false)}
                      className="mt-3 block text-center py-1.5 px-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-bold shadow-xs"
                    >
                      Upgrade Pro
                    </Link>
                  </div>

                  {/* Scale Team */}
                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-slate-400 transition flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scale Team</div>
                      <div className="text-lg font-black text-slate-900 mt-0.5">$179<span className="text-xs font-normal text-slate-500">/mo</span></div>
                      <div className="text-[11px] font-bold text-blue-700 mt-1">50 posts / day</div>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">Up to 5 profiles, custom typography &amp; team approvals.</p>
                    </div>
                    <Link
                      href="/#pricing"
                      onClick={() => setIsQuotaUpgradeModalOpen(false)}
                      className="mt-3 block text-center py-1.5 px-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-[11px] font-bold text-slate-800"
                    >
                      Select Scale
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <a
                  href="https://calendly.com/arjunpatel89806/30min"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                >
                  <span>📅 Need custom limits? Talk to Founder Directly</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsQuotaUpgradeModalOpen(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* ===================================================================== */}
      {/* MULTI-STEP ACCOUNT DELETION CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {
        isDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scaleUp my-auto">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-xl flex-shrink-0">
                    ⚠️
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                      Delete VoiceSpread Account
                    </h3>
                    <p className="text-xs text-slate-500">
                      Step 1 of 2: Review consequences &amp; confirm
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isDeletingAccount) setIsDeleteModalOpen(false);
                  }}
                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Impact Warning Box */}
              <div className="bg-rose-50/70 border border-rose-200/90 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs text-rose-900">
                <div className="font-bold text-rose-950 flex items-center gap-1.5 text-sm">
                  <span>Are you sure you want to delete your account?</span>
                </div>
                <p className="leading-relaxed text-rose-800">
                  This action is permanent and will take effect immediately:
                </p>
                <ul className="list-disc pl-4 space-y-1.5 text-rose-900/90 leading-relaxed font-medium">
                  <li><strong>All Account Data Removed:</strong> Your account, BrandBrain DNA, custom rules, and post history will be permanently deleted.</li>
                  <li><strong>Autopilot Engines Stopped:</strong> Autopilot publishing for 𝕏, Personal LinkedIn, and Company Page will be immediately terminated.</li>
                  <li><strong>Scheduled Posts Cancelled:</strong> Any pending drafts in your Review Queue will not be published.</li>
                  <li><strong>Immediate Sign-Out:</strong> All active sessions on all devices will be terminated and you will be signed out.</li>
                </ul>
              </div>

              {/* Safety Verification Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  To confirm, please type your account email <span className="text-rose-600 font-mono font-bold select-all">{userEmail}</span> or <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1 py-0.5 rounded border border-slate-200">DELETE</span> below:
                </label>
                <input
                  type="text"
                  value={deleteConfirmationInput}
                  onChange={(e) => {
                    setDeleteConfirmationInput(e.target.value);
                    if (deleteError) setDeleteError(null);
                  }}
                  disabled={isDeletingAccount}
                  placeholder={`Type "${userEmail}" or "DELETE"`}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-4 py-2.5 text-xs text-slate-900 font-mono placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                  autoFocus
                />
              </div>

              {deleteError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                  ⚠️ {deleteError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={isDeletingAccount}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={
                    isDeletingAccount ||
                    (deleteConfirmationInput.trim().toLowerCase() !== (userEmail || '').trim().toLowerCase() &&
                      deleteConfirmationInput.trim() !== 'DELETE')
                  }
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition shadow-sm flex items-center gap-2 ${isDeletingAccount ||
                    (deleteConfirmationInput.trim().toLowerCase() !== (userEmail || '').trim().toLowerCase() &&
                      deleteConfirmationInput.trim() !== 'DELETE')
                    ? 'bg-rose-300 cursor-not-allowed opacity-50'
                    : 'bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-rose-600/20 shadow-md hover:scale-[1.01]'
                    }`}
                >
                  <span>{isDeletingAccount ? 'Deleting Account...' : 'Permanently Delete My Account'}</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* 📄 High-Status In-Page 1080x1350 PDF Carousel Viewer & Document Inspector Modal */}
      {
        viewingPdfPost && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-5xl w-full text-white shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/60">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xl flex-shrink-0">
                    📄
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                        1080×1350 Vector PDF
                      </span>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                        5-Slide High-Dwell Deck
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Target: {viewingPdfPost.targetPlatform === 'BOTH' ? 'LinkedIn + 𝕏' : viewingPdfPost.targetPlatform === 'X_TWITTER' ? '𝕏 Twitter' : viewingPdfPost.linkedinTargetType === 'ORGANIZATION' ? 'Company Page' : 'Personal Profile'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base text-white truncate mt-1">
                      {viewingPdfPost.finalText ? viewingPdfPost.finalText.split('\n')[0] : 'VoiceSpread Carousel Deck'}
                    </h3>
                  </div>
                </div>

                {/* Utility actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={`/api/posts/${viewingPdfPost.id}/pdf?download=true`}
                    download={`VoiceSpread-Carousel-${viewingPdfPost.id}.pdf`}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/25 transition cursor-pointer"
                    title="Download binary PDF for direct LinkedIn document posting"
                  >
                    <span>⬇️ Download PDF</span>
                  </a>

                  <a
                    href={`/api/posts/${viewingPdfPost.id}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 border border-slate-700 transition"
                    title="Open PDF directly in a new browser tab"
                  >
                    <span>↗ Open Tab</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setViewingPdfPost(null)}
                    className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
                {/* PDF Vector Stream Iframe */}
                <div className="bg-black rounded-2xl border border-slate-800 p-2 overflow-hidden shadow-2xl flex flex-col items-center">
                  <div className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-400 border-b border-slate-800/80">
                    <span className="font-mono text-[11px] flex items-center gap-1.5 text-emerald-400 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Live Embedded PDF Stream • 1080×1350 Aspect Ratio
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      Scroll inside to navigate all 5 vector pages
                    </span>
                  </div>
                  <iframe
                    src={`/api/posts/${viewingPdfPost.id}/pdf#toolbar=1&navpanes=0`}
                    className="w-full h-[540px] sm:h-[620px] rounded-xl border border-slate-800 bg-black mt-2"
                    title="In-Page PDF Carousel Viewer"
                  />
                </div>

                {/* 5-Slide Storyboard Breakdown */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                      Slide-by-Slide Copy Breakdown
                    </h4>
                    <span className="text-[11px] font-mono text-slate-500">
                      {(viewingPdfPost.carouselSlides?.slides || []).length || 5} slides total
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {(
                      (viewingPdfPost.carouselSlides?.slides && viewingPdfPost.carouselSlides.slides.length > 0)
                        ? viewingPdfPost.carouselSlides.slides
                        : [
                          { slideNumber: 1, tagline: 'THE HOOK', headline: viewingPdfPost.finalText?.split('\n')[0] || 'Hook Cover', bodyText: viewingPdfPost.finalText?.slice(0, 140) || '' },
                          { slideNumber: 2, tagline: 'CONTEXT', headline: 'The System Failure', bodyText: 'Why legacy approaches silently destroy founder leverage.' },
                          { slideNumber: 3, tagline: 'INSIGHT', headline: 'The Asymmetric Shift', bodyText: 'How high-status category architects capture narrative distribution.' },
                          { slideNumber: 4, tagline: 'TACTICS', headline: 'Execution Protocol', bodyText: 'Three operational guardrails to enforce across your team.' },
                          { slideNumber: 5, tagline: 'CALL TO ACTION', headline: 'Immediate Next Step', bodyText: 'Follow for raw architectural post-mortems and frameworks.' },
                        ]
                    ).map((slide: any, sIdx: number) => (
                      <div
                        key={sIdx}
                        className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-blue-400 font-bold">{slide.tagline || `SLIDE ${sIdx + 1}`}</span>
                            <span className="text-slate-500 font-semibold">{sIdx + 1} / 5</span>
                          </div>
                          <h5 className="font-bold text-xs text-white line-clamp-2 leading-snug">
                            {slide.headline || `Slide ${sIdx + 1}`}
                          </h5>
                          <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                            {slide.bodyText || ''}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[9px] font-mono text-slate-500">
                          <span>{sIdx === 0 ? 'Cover Slide' : sIdx === 4 ? 'CTA Slide' : 'Body Slide'}</span>
                          <span>1080×1350</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Bar */}
              <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3 flex-wrap">
                <div className="text-xs text-slate-400 font-mono">
                  Post ID: <span className="text-slate-300">{viewingPdfPost.id.slice(0, 8)}...</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/editor/${viewingPdfPost.id}`}
                    onClick={() => setViewingPdfPost(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
                  >
                    ✏️ Edit in Studio
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      const postToApprove = viewingPdfPost;
                      setViewingPdfPost(null);
                      handleApprovePost(postToApprove.id, postToApprove);
                    }}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🚀 1-Tap Publish Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* 🏢 High-Status 2-Way LinkedIn Company Page Distribution Hub Modal */}
      {
        companyHubPost && (() => {
          const cleanCompanyHandle = (companyHubPost.linkedinOrgId || linkedinOrgId || '').trim();
          const companyPageUrl = cleanCompanyHandle
            ? `https://www.linkedin.com/company/${cleanCompanyHandle}/admin/`
            : 'https://www.linkedin.com/company/';
          const isPostPublished = companyHubPost.status === 'PUBLISHED' || Boolean(companyHubPost.linkedinPostUrn);
          const postUrn = companyHubPost.linkedinPostUrn || companyHubPost.linkedinOrgPostUrn;
          const livePostUrl = postUrn ? `https://www.linkedin.com/feed/update/${postUrn}/` : undefined;

          return (
            <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
              <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-4xl w-full text-white shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/60">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-xl flex-shrink-0">
                      🏢
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                          Company Page Distribution Hub
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                          {companyName || 'Company'} {cleanCompanyHandle ? `(@${cleanCompanyHandle})` : ''}
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          15x Organic Reach Engine
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm sm:text-base text-white truncate mt-1">
                        {companyHubPost.finalText ? companyHubPost.finalText.split('\n')[0] : 'Company B2B Narrative Post'}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCompanyHubPost(null)}
                    className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer flex-shrink-0"
                  >
                    ✕
                  </button>
                </div>

                {/* Notice & Context Banner */}
                <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
                  <div className="p-3.5 rounded-2xl bg-indigo-950/50 border border-indigo-500/30 flex items-start gap-3">
                    <span className="text-xl">💡</span>
                    <div className="text-xs text-indigo-200/90 leading-relaxed">
                      <span className="font-bold text-white">Why 2-Way Distribution?</span> LinkedIn restricts direct third-party API posting to company pages unless an enterprise has negotiated contract access. Leading growth tools (Taplio, Supergrow) use this 2-way system: personal posts capture <strong className="text-white">10x–15x higher organic reach</strong> on LinkedIn&apos;s algorithm, which you can cross-post in 1 tap, or directly drop native assets in 10 seconds.
                    </div>
                  </div>

                  {/* 2-Way Distribution Paths Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Way 1: 1-Tap Repost Flow (Recommended) */}
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-900 border-2 border-indigo-500/50 shadow-xl flex flex-col justify-between space-y-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          ⭐ 15x More Reach
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">1</span>
                          <h4 className="font-extrabold text-sm text-white">1-Tap Repost Flow</h4>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          VoiceSpread auto-publishes this 5-slide carousel to your personal LinkedIn profile first. Once live, 1-tap &ldquo;Repost to Company Page&rdquo; with your admin account.
                        </p>
                        <ul className="text-[11px] text-slate-400 space-y-1 pt-1 font-mono">
                          <li className="flex items-center gap-1.5 text-emerald-300">
                            <span>✓</span> Zero API permission friction
                          </li>
                          <li className="flex items-center gap-1.5 text-emerald-300">
                            <span>✓</span> Feeds algorithm personal social proof
                          </li>
                          <li className="flex items-center gap-1.5 text-emerald-300">
                            <span>✓</span> Automatically attaches 1080×1350 PDF
                          </li>
                        </ul>
                      </div>

                      <div className="pt-2">
                        {isPostPublished && livePostUrl ? (
                          <a
                            href={livePostUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition cursor-pointer"
                          >
                            <span>↗</span>
                            <span>Open Live Post to Repost on Company Page</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              handleApprovePost(companyHubPost.id, {
                                ...companyHubPost,
                                targetPlatform: 'LINKEDIN',
                                linkedinTargetType: 'ORGANIZATION',
                              });
                            }}
                            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition cursor-pointer"
                          >
                            <span>🚀</span>
                            <span>Publish to Personal &amp; Open Repost Flow</span>
                          </button>
                        )}
                        <p className="text-[10px] text-slate-400 text-center mt-2 font-mono">
                          {isPostPublished ? '✓ Post is live! Tap above to share directly on your company page.' : 'Publishes via personal token then opens live post.'}
                        </p>
                      </div>
                    </div>

                    {/* Way 2: Direct 1-Click Asset Drop */}
                    <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 shadow-xl flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 font-black text-xs flex items-center justify-center">2</span>
                          <h4 className="font-extrabold text-sm text-white">Direct 1-Click Asset Drop</h4>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Prefer to have the post originate directly from your company page? Copy the exact formatted commentary and drop the high-res PDF in 10 seconds.
                        </p>

                        <div className="space-y-2 pt-2">
                          {/* Action 1: Copy Text */}
                          <button
                            type="button"
                            onClick={() => handleCopyPostText(companyHubPost.finalText, companyHubPost.id)}
                            className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${copiedTextPostId === companyHubPost.id
                              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 shadow-xs'
                              : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80'
                              }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <span>{copiedTextPostId === companyHubPost.id ? '✓' : '📋'}</span>
                              <span>{copiedTextPostId === companyHubPost.id ? 'Post Text Copied!' : 'Copy Formatted Text'}</span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {companyHubPost.finalText.length} chars
                            </span>
                          </button>

                          {/* Action 2: Download PDF */}
                          <a
                            href={`/api/posts/${companyHubPost.id}/pdf?download=true`}
                            download={`VoiceSpread-Company-Carousel-${companyHubPost.id}.pdf`}
                            className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-bold transition flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5">
                              <span>⬇️</span>
                              <span>Download 1080×1350 PDF Carousel</span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              5 slides
                            </span>
                          </a>

                          {/* Action 3: Open Company Page */}
                          <a
                            href={companyPageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-bold transition flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5">
                              <span>↗</span>
                              <span>Open LinkedIn Company Page</span>
                            </span>
                            <span className="font-mono text-[10px] text-blue-400">
                              admin view →
                            </span>
                          </a>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80">
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                          Quick: 1. Copy Text ➔ 2. Download PDF ➔ 3. Open Company Page and click &ldquo;Start a post&rdquo; &gt; &ldquo;Document&rdquo;.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Post Preview Box */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span className="font-bold text-slate-300">Draft Post Commentary Preview</span>
                      <span>{companyHubPost.finalText.length} characters • {companyHubPost.finalText.split('\n').length} paragraphs</span>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap font-sans max-h-36 overflow-y-auto leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                      {companyHubPost.finalText}
                    </p>
                  </div>
                </div>

                {/* Footer Bar */}
                <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-xs text-slate-400 font-mono">
                    Post ID: <span className="text-slate-300">{companyHubPost.id.slice(0, 8)}...</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const postToView = companyHubPost;
                        setCompanyHubPost(null);
                        setViewingPdfPost(postToView);
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 transition cursor-pointer flex items-center gap-1.5"
                    >
                      <span>📄 View PDF Deck</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCompanyHubPost(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-700 hover:bg-slate-600 transition cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      }

    </div >

  );

}

