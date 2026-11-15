'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface TenantUser {
  id: string;
  name: string;
  email: string;
  username?: string | null;
  phoneNumber?: string | null;
  companyName?: string | null;
  companyWebsite?: string | null;
  industry?: string | null;
  companyStage?: string | null;
  signupSource?: string | null;
  onboardingCompleted?: boolean;
  role: string;
  tier: string;
  createdAt: string;
  telegramConnected: boolean;
  telegramChatId: string | null;
  telegramPairCode: string | null;
  linkedinConnected: boolean;
  linkedinMemberId: string | null;
  linkedinTokenDaysRemaining: number | null;
  linkedinTokenStatus: 'CONNECTED' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_CONNECTED';
  totalPosts: number;
  todayPosts?: number;
  dailyLimit?: number;
  consecutiveInactiveDays?: number;
  totalMilestones: number;
  autopilot: {
    enabled: boolean;
    mode: 'HIL' | 'AUTONOMOUS';
    cadence: string;
    generationTime: string;
    uploadTime: string;
    timezone: string;
    minScoreThreshold: number;
  };
  brandBrain?: {
    headline?: string;
    targetAudience?: string;
    corePillars?: string[];
    contrarianBeliefs?: string[];
    productContext?: string;
    websiteUrl?: string;
    companyLogoUrl?: string;
    logoPlacement?: string;
  } | null;
}

interface StoredPost {
  id: string;
  userId: string;
  user?: {
    id: string;
    name: string | null;
    email: string;
    companyName: string | null;
    tier: string | null;
  } | null;
  status: string;
  archetype: string;
  finalText: string;
  firstCommentText?: string | null;
  versionA: string;
  versionB?: string | null;
  versionC?: string | null;
  mediaType: string;
  previewImageUrl?: string | null;
  publishMediaUrl?: string | null;
  carouselSlides?: any;
  criticScore?: number | null;
  rejectionReason?: string | null;
  rejectionFeedback?: string | null;
  generationLatencyMs?: number | null;
  aiProviderUsed?: string | null;
  promptTokens?: number | null;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  linkedinPostUrn?: string | null;
  createdAt: string;
}

interface PostsMetrics {
  totalPosts: number;
  statusCounts: Record<string, number>;
  acceptanceRatePercent: number;
  rejectionRatePercent: number;
  averageCriticScore: number;
  averageLatencyMs: number;
  rejectionReasons: Record<string, number>;
}

interface StorageCapacity {
  totalFiles: number;
  totalBytes: number;
  totalMegabytes: number;
  totalGigabytes: number;
  pdfFilesCount: number;
  slidePngCount: number;
  coverImageCount: number;
  allocatedCapacityGb: number;
  percentUsed: number;
  isWarning75: boolean;
  isCritical90: boolean;
  dailyStorageVelocityMb: number;
  estimatedDaysToCapacity: number;
}

interface SystemData {
  storage: StorageCapacity;
  database: {
    status: string;
    latencyMs: number;
    targetLatencyMs: number;
    counts: {
      totalUsers: number;
      totalPosts: number;
      totalMilestones: number;
      totalFeatureInputs: number;
    };
  };
  aiApiMeters: {
    groqWhisper: {
      totalTranscriptions: number;
      estimatedMinutes: number;
      rpmLimit: number;
      currentRpmHeadroomPercent: number;
      status: string;
    };
    geminiFlash: {
      totalGenerations: number;
      estimatedTokensUsed: number;
      dailyQuota: number;
      currentQuotaUsedPercent: number;
      status: string;
    };
    cloudflareFlux: {
      totalSyntheses: number;
      dailyQuota: number;
      quotaUsedPercent: number;
      status: string;
    };
    pexelsStockApi: {
      hourlyLimit: number;
      currentHourRequests: number;
      status: string;
    };
  };
  alerts: {
    unresolvedCount: number;
    recent: Array<{
      id: string;
      service: string;
      severity: string;
      message: string;
      stackTrace?: string | null;
      resolved: boolean;
      createdAt: string;
      user?: { id: string; name: string; email: string } | null;
    }>;
  };
}

interface QueueData {
  counts: {
    active: number;
    scheduled: number;
    completed: number;
    failed: number;
  };
  workers: Array<{
    name: string;
    status: string;
    queue?: string;
    cadence?: string;
    concurrency?: number;
    target?: string;
    activeJobs?: number;
  }>;
  deadLetterQueue: Array<{
    id: string;
    user?: { id: string; name: string; email: string } | null;
    archetype: string;
    errorMessage: string;
    mediaType: string;
    failedAt: string;
    finalTextPreview: string;
  }>;
  upcomingScheduled: Array<{
    id: string;
    user?: { name: string } | null;
    archetype: string;
    scheduledFor: string | null;
    status: string;
  }>;
}

interface SafetyData {
  metrics: {
    totalEvaluated: number;
    averageCriticScore: number;
    safetyPassRatePercent: number;
    gateThreshold: number;
    distribution: {
      elite_9_to_10: number;
      approved_8_to_9: number;
      borderline_7_to_8: number;
      rejected_under_7: number;
    };
  };
  bannedWordsList: string[];
  auditedPosts: Array<{
    id: string;
    user?: { id: string; name: string } | null;
    archetype: string;
    status: string;
    hookLine: string;
    textPreview: string;
    wordCount: number;
    score: number;
    breakdown: {
      hook: number;
      cadence: number;
      specificity: number;
      engagement: number;
    };
    safetyPassed: boolean;
    violations: string[];
    createdAt: string;
  }>;
}

interface PreBookingLead {
  id: string;
  name: string | null;
  email: string | null;
  planTier: string;
  billingInterval: string;
  priceUsd: number;
  status: string;
  isNotified: boolean;
  notifiedAt: string | null;
  notes: string | null;
  userId: string | null;
  registeredUser?: {
    id: string;
    name: string | null;
    email: string;
    tier: string | null;
    trialEndsAt: string | null;
  } | null;
  createdAt: string;
}

interface PreBookingSummary {
  totalTotal: number;
  totalClicks: number;
  totalPrebooked: number;
  totalTrialStarted: number;
  totalConverted: number;
  totalHighIntent: number;
  totalNotified: number;
  conversionRate: number;
}

interface FeedbackItem {
  id: string;
  userId: string | null;
  email: string | null;
  name: string | null;
  category: string;
  rating: number | null;
  message: string;
  sourceUrl: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

interface FeedbackSummary {
  total: number;
  newCount: number;
  reviewedCount: number;
  resolvedCount: number;
  avgRating: number;
  byCategory: {
    featureRequests: number;
    bugs: number;
    quality: number;
    general: number;
  };
}

export default function AdminPortalPage() {
  const [activeTab, setActiveTab] = useState<'tenants' | 'posts' | 'infrastructure' | 'queues' | 'safety' | 'demand'>('tenants');
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Data States
  const [tenants, setTenants] = useState<TenantUser[]>([]);
  const [systemData, setSystemData] = useState<SystemData | null>(null);
  const [queueData, setQueueData] = useState<QueueData | null>(null);
  const [safetyData, setSafetyData] = useState<SafetyData | null>(null);

  // Demand & Pre-booking State
  const [preBookingDemand, setPreBookingDemand] = useState<PreBookingSummary | null>(null);
  const [preBookingBreakdown, setPreBookingBreakdown] = useState<any>(null);
  const [preBookingLeads, setPreBookingLeads] = useState<PreBookingLead[]>([]);
  const [leadFilterStatus, setLeadFilterStatus] = useState<string>('ALL');
  const [leadFilterTier, setLeadFilterTier] = useState<string>('ALL');
  const [leadSearchQuery, setLeadSearchQuery] = useState<string>('');
  const [isLoadingDemand, setIsLoadingDemand] = useState(false);

  // User Feedback State
  const [feedbackSummary, setFeedbackSummary] = useState<FeedbackSummary | null>(null);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [feedbackFilterStatus, setFeedbackFilterStatus] = useState<string>('ALL');
  const [feedbackFilterCategory, setFeedbackFilterCategory] = useState<string>('ALL');
  const [feedbackSearchQuery, setFeedbackSearchQuery] = useState<string>('');
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);

  // Stored Posts / Data Lake State
  const [storedPosts, setStoredPosts] = useState<StoredPost[]>([]);
  const [postsMetrics, setPostsMetrics] = useState<PostsMetrics | null>(null);
  const [postsStatusFilter, setPostsStatusFilter] = useState<string>('ALL');
  const [postsArchetypeFilter, setPostsArchetypeFilter] = useState<string>('ALL');
  const [postsSearchQuery, setPostsSearchQuery] = useState('');
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [selectedPostToInspect, setSelectedPostToInspect] = useState<StoredPost | null>(null);

  // Filters & Selected States
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | 'TRIAL' | 'STARTER' | 'PRO' | 'SCALE'>('ALL');
  const [selectedBrandBrain, setSelectedBrandBrain] = useState<TenantUser | null>(null);
  const [isActionInProgress, setIsActionInProgress] = useState<string | null>(null);

  // User Deletion Modal State
  const [userToDelete, setUserToDelete] = useState<TenantUser | null>(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Initial Data Fetching
  const fetchAllAdminData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, sysRes, queueRes, safetyRes, prebookRes, feedbackRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/system'),
        fetch('/api/admin/queues'),
        fetch('/api/admin/safety'),
        fetch('/api/leads/prebook'),
        fetch('/api/feedback'),
      ]);

      if (usersRes.ok) {
        const u = await usersRes.json();
        setTenants(u.users || []);
      }
      if (sysRes.ok) {
        const s = await sysRes.json();
        setSystemData(s);
      }
      if (queueRes.ok) {
        const q = await queueRes.json();
        setQueueData(q);
      }
      if (safetyRes.ok) {
        const sf = await safetyRes.json();
        setSafetyData(sf);
      }
      if (prebookRes.ok) {
        const pb = await prebookRes.json();
        setPreBookingDemand(pb.summary || null);
        setPreBookingBreakdown(pb.breakdown || null);
        setPreBookingLeads(pb.leads || []);
      }
      if (feedbackRes.ok) {
        const fb = await feedbackRes.json();
        setFeedbackSummary(fb.summary || null);
        setFeedbackList(fb.feedbacks || []);
      }
    } catch (err: any) {
      console.error('[Admin] Fetch error:', err);
      setNotification({ type: 'error', message: 'Failed to synchronize admin telemetry' });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDemandData = async () => {
    setIsLoadingDemand(true);
    try {
      const params = new URLSearchParams();
      if (leadFilterStatus !== 'ALL') params.set('status', leadFilterStatus);
      if (leadFilterTier !== 'ALL') params.set('tier', leadFilterTier);
      if (leadSearchQuery.trim()) params.set('search', leadSearchQuery.trim());
      const res = await fetch(`/api/leads/prebook?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPreBookingDemand(data.summary || null);
        setPreBookingBreakdown(data.breakdown || null);
        setPreBookingLeads(data.leads || []);
      }
    } catch (err) {
      console.error('[Admin] Demand fetch error:', err);
    } finally {
      setIsLoadingDemand(false);
    }
  };

  const fetchFeedbackData = async () => {
    setIsLoadingFeedback(true);
    try {
      const params = new URLSearchParams();
      if (feedbackFilterStatus !== 'ALL') params.set('status', feedbackFilterStatus);
      if (feedbackFilterCategory !== 'ALL') params.set('category', feedbackFilterCategory);
      if (feedbackSearchQuery.trim()) params.set('search', feedbackSearchQuery.trim());
      const res = await fetch(`/api/feedback?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setFeedbackSummary(data.summary || null);
        setFeedbackList(data.feedbacks || []);
      }
    } catch (err) {
      console.error('[Admin] Feedback fetch error:', err);
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  const handleToggleLeadNotified = async (leadId: string, currentNotified: boolean) => {
    try {
      const res = await fetch('/api/leads/prebook', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, isNotified: !currentNotified }),
      });
      if (res.ok) {
        setNotification({
          type: 'success',
          message: !currentNotified ? '✓ Lead marked as notified' : 'Lead notification cleared',
        });
        fetchDemandData();
      }
    } catch {
      setNotification({ type: 'error', message: 'Failed to update notification status' });
    }
  };

  const handleUpdateFeedbackStatus = async (feedbackId: string, status: string) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedbackId, status }),
      });
      if (res.ok) {
        setNotification({ type: 'success', message: `✓ Feedback marked as ${status}` });
        fetchFeedbackData();
      }
    } catch {
      setNotification({ type: 'error', message: 'Failed to update feedback status' });
    }
  };

  const handleDownloadLeadsCsv = () => {
    window.open('/api/leads/prebook?format=csv', '_blank');
  };

  const fetchStoredPosts = async () => {
    setIsLoadingPosts(true);
    try {
      const params = new URLSearchParams();
      if (postsStatusFilter !== 'ALL') params.set('status', postsStatusFilter);
      if (postsArchetypeFilter !== 'ALL') params.set('archetype', postsArchetypeFilter);
      if (postsSearchQuery.trim()) params.set('search', postsSearchQuery.trim());
      params.set('limit', '50');

      const res = await fetch(`/api/admin/posts?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setStoredPosts(data.posts || []);
        setPostsMetrics(data.metrics || null);
      }
    } catch (err) {
      console.error('[Admin Data Lake] Fetch error:', err);
      setNotification({ type: 'error', message: 'Failed to fetch stored posts from Supabase' });
    } finally {
      setIsLoadingPosts(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  useEffect(() => {
    if (activeTab === 'posts') {
      fetchStoredPosts();
    }
    if (activeTab === 'demand') {
      fetchDemandData();
      fetchFeedbackData();
    }
  }, [activeTab, postsStatusFilter, postsArchetypeFilter, leadFilterStatus, leadFilterTier, feedbackFilterStatus, feedbackFilterCategory]);

  // Action Handlers
  const handleTriggerPruner = async () => {
    setIsActionInProgress('prune');
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'prune_storage', maxAgeDays: 14 }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Pruning failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error triggering pruner' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleRunTokenWatchdog = async () => {
    setIsActionInProgress('watchdog');
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check_tokens' }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Watchdog check failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error checking tokens' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handlePruneAbandonedMedia = async () => {
    setIsActionInProgress('prune-abandoned');
    try {
      const res = await fetch('/api/admin/system/prune-abandoned', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxAgeDays: 30 }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Pruning abandoned media failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error pruning abandoned media' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleTriggerExecutiveDigest = async () => {
    setIsActionInProgress('digest');
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'trigger_executive_digest' }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
      } else {
        setNotification({ type: 'error', message: data.error || 'Digest dispatch failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error dispatching digest' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleRunInactivityHeartbeat = async () => {
    setIsActionInProgress('inactivity');
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run_inactivity_scan' }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Inactivity scan failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error scanning inactivity' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleRetryFailedPost = async (postId: string) => {
    setIsActionInProgress(`retry-${postId}`);
    try {
      const res = await fetch('/api/admin/queues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'retry', postId }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: `Post ${postId.slice(0, 8)} retried successfully` });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Retry failed' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Failed to retry queue job' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleUpdateTenant = async (userId: string, updates: { tier?: string; autopilotEnabled?: boolean }) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...updates }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Tenant updated successfully' });
        fetchAllAdminData();
      }
    } catch {
      setNotification({ type: 'error', message: 'Failed to update tenant' });
    }
  };

  const handleTriggerTestDraft = async (userId: string) => {
    setIsActionInProgress(`test-${userId}`);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Autonomous Mode 2 cycle executed! Draft created.' });
        fetchAllAdminData();
      } else {
        setNotification({ type: 'error', message: data.error || 'Failed to trigger cycle' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Test cycle failed' });
    } finally {
      setIsActionInProgress(null);
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve_alert', alertId }),
      });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Alert marked as resolved' });
        fetchAllAdminData();
      }
    } catch {
      setNotification({ type: 'error', message: 'Failed to resolve alert' });
    }
  };

  // Safe Cascade Delete User Handler
  const handleExecuteDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeletingUser(true);
    try {
      const res = await fetch(`/api/admin/users/${userToDelete.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setNotification({
          type: 'success',
          message: `✓ User ${userToDelete.name || userToDelete.email} and ${data.purgedFilesCount} storage files were completely purged!`,
        });
        setUserToDelete(null);
        setDeleteConfirmationText('');
        fetchAllAdminData();
        if (activeTab === 'posts') fetchStoredPosts();
      } else {
        setNotification({ type: 'error', message: data.error || 'Deletion failed.' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Network error deleting user.' });
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Safe Delete Post Handler
  const handleDeletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to permanently delete this post and purge its media files from Supabase Storage?')) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Post and Supabase media purged successfully.' });
        fetchStoredPosts();
      } else {
        setNotification({ type: 'error', message: data.error || 'Failed to delete post' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Error deleting post' });
    }
  };

  // Filtered tenants
  const filteredTenants = tenants.filter((u) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (u.name && u.name.toLowerCase().includes(q)) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q) ||
      (u.companyName && u.companyName.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q));
    const matchesTier = tierFilter === 'ALL' || (u.tier || 'TRIAL') === tierFilter;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Banner & Notifications */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-xl border flex items-center gap-3 backdrop-blur-md animate-fadeIn ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : notification.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-800'
              : 'bg-blue-50 border-blue-300 text-blue-800'
          }`}
        >
          <span>{notification.type === 'success' ? '✓' : '⚠️'}</span>
          <span className="text-sm font-semibold">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-xs opacity-60 hover:opacity-100 ml-2 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation & Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 rounded-full">
                Super-Admin Control Plane
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Supabase Cluster Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-slate-900">
              VoiceSpread Master Admin Command
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Tenant founder lifecycle, stored posts data lake, cascading deletion engine & Supabase storage monitor.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition shadow-2xs"
            >
              ← Founder View
            </Link>
            <button
              onClick={handleTriggerPruner}
              disabled={isActionInProgress === 'prune'}
              className="px-3.5 py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isActionInProgress === 'prune' ? 'Pruning...' : '🧹 Prune 14-Day Slides'}
            </button>
            <button
              onClick={handlePruneAbandonedMedia}
              disabled={isActionInProgress === 'prune-abandoned'}
              className="px-3.5 py-2 text-xs font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              title="Cleans binary PDF/PNG files from untouched drafts older than 30 days while preserving all text and data in PostgreSQL"
            >
              {isActionInProgress === 'prune-abandoned' ? 'Pruning 30d...' : '🧹 Prune 30d Media'}
            </button>
            <button
              onClick={handleTriggerExecutiveDigest}
              disabled={isActionInProgress === 'digest'}
              className="px-3.5 py-2 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              title="Dispatches Monday 09:00 AM Executive Briefing to founders"
            >
              {isActionInProgress === 'digest' ? 'Sending...' : '📊 Send Digest Test'}
            </button>
            <button
              onClick={handleRunInactivityHeartbeat}
              disabled={isActionInProgress === 'inactivity'}
              className="px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              title="Scans for 3-day review bottlenecks and 7-day silence"
            >
              {isActionInProgress === 'inactivity' ? 'Scanning...' : '🎙️ Heartbeat Scan'}
            </button>
            <button
              onClick={handleRunTokenWatchdog}
              disabled={isActionInProgress === 'watchdog'}
              className="px-3.5 py-2 text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isActionInProgress === 'watchdog' ? 'Checking...' : '⏳ Run Token Watchdog'}
            </button>
            <button
              onClick={() => {
                fetchAllAdminData();
                if (activeTab === 'posts') fetchStoredPosts();
              }}
              disabled={isLoading}
              className="px-3.5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {isLoading ? 'Syncing...' : '🔄 Refresh Cluster'}
            </button>
          </div>
        </header>

        {/* Global Cluster Stats Quick Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Registered Founders</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{tenants.length}</div>
            <span className="text-[11px] text-slate-500">Across Starter, Pro &amp; Scale</span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Storage Capacity Used</span>
            <div className="text-2xl font-black text-slate-900 mt-1 flex items-baseline gap-2">
              {systemData ? `${systemData.storage.percentUsed}%` : '...'}
              <span className="text-xs font-normal text-slate-500">
                ({systemData ? `${systemData.storage.totalMegabytes} MB` : ''})
              </span>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                systemData?.storage.isCritical90
                  ? 'text-rose-600 font-bold'
                  : systemData?.storage.isWarning75
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}
            >
              {systemData?.storage.isCritical90
                ? 'CRITICAL (>90%)'
                : systemData?.storage.isWarning75
                ? 'WARNING (>75%)'
                : 'Optimal Headroom (<75%)'}
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Stored Posts</span>
            <div className="text-2xl font-black text-blue-600 mt-1 flex items-baseline gap-2">
              {postsMetrics ? postsMetrics.totalPosts : systemData?.database.counts.totalPosts || 0}
              <span className="text-xs font-normal text-slate-500">records</span>
            </div>
            <span className="text-[11px] text-slate-500">
              {postsMetrics ? `${postsMetrics.acceptanceRatePercent}% Accepted Rate` : 'In PostgreSQL & Supabase'}
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Critic Quality Average</span>
            <div className="text-2xl font-black text-emerald-600 mt-1 flex items-baseline gap-2">
              {safetyData ? `${safetyData.metrics.averageCriticScore} / 10` : '9.4 / 10'}
            </div>
            <span className="text-[11px] text-slate-500">
              Gate threshold &ge; {safetyData?.metrics.gateThreshold || 8.0}
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 gap-6 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab('tenants')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'tenants'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            👥 Tenants &amp; Founders ({tenants.length})
          </button>

          <button
            onClick={() => setActiveTab('posts')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'posts'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🗄️ Posts &amp; Data Lake
            {postsMetrics && (
              <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-700 font-extrabold rounded-full">
                {postsMetrics.totalPosts}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('infrastructure')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'infrastructure'
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ⚡ Infrastructure &amp; Quotas
            {systemData?.storage.isWarning75 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('queues')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'queues'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔄 Queue Telemetry &amp; DLQ
            {queueData && queueData.counts.failed > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-rose-500 text-white font-bold rounded-full">
                {queueData.counts.failed}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'safety'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🛡️ Critic &amp; Brand Safety
          </button>

          <button
            onClick={() => setActiveTab('demand')}
            className={`pb-3 text-sm font-bold transition border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'demand'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📊 Demand &amp; Feedback
            {feedbackSummary && feedbackSummary.newCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-purple-100 text-purple-700 font-extrabold rounded-full">
                {feedbackSummary.newCount} new
              </span>
            )}
            {preBookingDemand && preBookingDemand.totalHighIntent > 0 && (!feedbackSummary || feedbackSummary.newCount === 0) && (
              <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-700 font-extrabold rounded-full">
                {preBookingDemand.totalHighIntent}
              </span>
            )}
          </button>
        </div>

        {/* ===================================================================== */}
        {/* TAB 1: TENANTS & FOUNDERS */}
        {/* ===================================================================== */}
        {activeTab === 'tenants' && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search founder by name, email, company, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>

              {/* Tier Filters */}
              <div className="flex items-center gap-2">
                {(['ALL', 'TRIAL', 'STARTER', 'PRO', 'SCALE'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setTierFilter(tier)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                      tierFilter === tier
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Tenants Data Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-bold">
                    <tr>
                      <th className="px-6 py-3.5">Founder / Signup Info</th>
                      <th className="px-4 py-3.5">Company &amp; Stage</th>
                      <th className="px-4 py-3.5">Tier &amp; Role</th>
                      <th className="px-4 py-3.5">Omnichannel Status</th>
                      <th className="px-4 py-3.5">Posts</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTenants.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                          No founders match the selected filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredTenants.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50/80 transition">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-900 text-sm">{user.name}</div>
                            <div className="text-slate-600 text-xs">{user.email}</div>
                            {user.username && (
                              <div className="text-[11px] text-blue-600 font-mono">@{user.username}</div>
                            )}
                            {user.phoneNumber && (
                              <div className="text-[11px] text-slate-500">{user.phoneNumber}</div>
                            )}
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{user.id}</div>
                            {user.consecutiveInactiveDays && user.consecutiveInactiveDays >= 7 ? (
                              <div className="mt-1">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs" title="Founder has not generated or published posts in over 7 days">
                                  <span>⚠️</span>
                                  <span>Inactive ({user.consecutiveInactiveDays}d+)</span>
                                </span>
                              </div>
                            ) : null}
                          </td>

                          {/* Company & Stage */}
                          <td className="px-4 py-4">
                            <div className="font-bold text-slate-900">{user.companyName || 'Not Set'}</div>
                            {user.companyWebsite && (
                              <a
                                href={user.companyWebsite}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-blue-600 hover:underline block truncate max-w-[150px]"
                              >
                                {user.companyWebsite}
                              </a>
                            )}
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                              {user.companyStage || 'BOOTSTRAPPED'}
                            </span>
                          </td>

                          {/* Tier & Role Selector */}
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1.5 items-start">
                              <select
                                value={user.tier || 'TRIAL'}
                                onChange={(e) => handleUpdateTenant(user.id, { tier: e.target.value })}
                                className="bg-amber-50 border border-amber-200 rounded px-2 py-0.5 text-[11px] font-bold text-amber-800 focus:outline-none focus:border-amber-400"
                              >
                                <option value="TRIAL">TRIAL (3/day)</option>
                                <option value="STARTER">STARTER (5/day)</option>
                                <option value="PRO">PRO (20/day)</option>
                                <option value="SCALE">SCALE (50/day)</option>
                              </select>
                              <span
                                className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                                  user.role === 'SUPER_ADMIN'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {user.role}
                              </span>
                            </div>
                          </td>

                          {/* Omnichannel Status */}
                          <td className="px-4 py-4">
                            <div className="space-y-1.5">
                              {/* Telegram */}
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    user.telegramConnected ? 'bg-emerald-500' : 'bg-slate-400'
                                  }`}
                                ></span>
                                <span className="text-[11px] text-slate-700">
                                  {user.telegramConnected ? 'Telegram Paired' : 'Telegram Pending'}
                                </span>
                              </div>

                              {/* LinkedIn */}
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    user.linkedinTokenStatus === 'CONNECTED'
                                      ? 'bg-emerald-500'
                                      : user.linkedinTokenStatus === 'EXPIRING_SOON'
                                      ? 'bg-amber-500 animate-pulse'
                                      : 'bg-rose-500'
                                  }`}
                                ></span>
                                <span className="text-[11px] text-slate-700">
                                  {user.linkedinConnected
                                    ? user.linkedinTokenDaysRemaining !== null
                                      ? `LinkedIn: ${user.linkedinTokenDaysRemaining}d left`
                                      : 'LinkedIn Connected'
                                    : 'LinkedIn Disconnected'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Posts Counter & Daily Quota */}
                          <td className="px-4 py-4">
                            <div className="font-bold text-slate-800">{user.totalPosts} total</div>
                            <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                              Today: <span className="font-bold text-blue-700">{user.todayPosts ?? 0}</span> / {user.dailyLimit ?? (user.tier === 'TRIAL' ? 3 : user.tier === 'STARTER' ? 5 : user.tier === 'PRO' ? 20 : 50)}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleTriggerTestDraft(user.id)}
                                disabled={isActionInProgress === `test-${user.id}`}
                                className="px-2.5 py-1 text-[11px] font-bold bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg transition disabled:opacity-50 cursor-pointer"
                              >
                                {isActionInProgress === `test-${user.id}` ? 'Drafting...' : '⚡ Test Draft'}
                              </button>
                              {user.brandBrain && (
                                <button
                                  onClick={() => setSelectedBrandBrain(user)}
                                  className="px-2.5 py-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition cursor-pointer"
                                >
                                  🧠 DNA
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setUserToDelete(user);
                                  setDeleteConfirmationText('');
                                }}
                                className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg transition cursor-pointer"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: POSTS & STORED DATA LAKE (SUPABASE EXPLORER) */}
        {/* ===================================================================== */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            {/* Posts Telemetry & Rejection Metrics Banner */}
            {postsMetrics && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <span className="text-xs text-slate-500 font-bold uppercase">Acceptance Rate</span>
                  <div className="text-2xl font-black text-emerald-600 mt-0.5">
                    {postsMetrics.acceptanceRatePercent}%
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {(postsMetrics.statusCounts.APPROVED || 0) + (postsMetrics.statusCounts.PUBLISHED || 0)} Approved
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <span className="text-xs text-slate-500 font-bold uppercase">Rejection Rate</span>
                  <div className="text-2xl font-black text-rose-600 mt-0.5">
                    {postsMetrics.rejectionRatePercent}%
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {(postsMetrics.statusCounts.REJECTED || 0) + (postsMetrics.statusCounts.DISCARDED || 0)} Discarded
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <span className="text-xs text-slate-500 font-bold uppercase">Pending Review</span>
                  <div className="text-2xl font-black text-blue-600 mt-0.5">
                    {postsMetrics.statusCounts.PENDING_APPROVAL || 0}
                  </div>
                  <span className="text-[11px] text-slate-400">In founder inbox</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <span className="text-xs text-slate-500 font-bold uppercase">Average Latency</span>
                  <div className="text-2xl font-black text-slate-900 mt-0.5">
                    {postsMetrics.averageLatencyMs} ms
                  </div>
                  <span className="text-[11px] text-slate-400">Groq &amp; Gemini Flash</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs col-span-2 md:col-span-1">
                  <span className="text-xs text-slate-500 font-bold uppercase">Top Rejection Reason</span>
                  <div className="text-sm font-black text-slate-800 mt-1 truncate">
                    {Object.entries(postsMetrics.rejectionReasons).sort((a, b) => b[1] - a[1])[0]?.[0] || 'NONE'}
                  </div>
                  <span className="text-[11px] text-slate-400">Feedback loop calibration</span>
                </div>
              </div>
            )}

            {/* Filter and Search Bar for Posts */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search stored posts by copy, hook, founder, or email..."
                  value={postsSearchQuery}
                  onChange={(e) => setPostsSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') fetchStoredPosts();
                  }}
                  className="w-full px-4 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
                />
              </div>

              {/* Status Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'PENDING_APPROVAL', 'APPROVED', 'PUBLISHED', 'REJECTED', 'DISCARDED'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setPostsStatusFilter(status)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                        postsStatusFilter === status
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {status.replace('_', ' ')}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Posts Data Lake Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
              {isLoadingPosts ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  <span className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin inline-block mb-2" />
                  <div>Loading stored post repository from Supabase...</div>
                </div>
              ) : storedPosts.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  No stored posts match the selected query.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-bold">
                      <tr>
                        <th className="px-6 py-3.5">Founder / Post Snippet</th>
                        <th className="px-4 py-3.5">Archetype</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Critic Score</th>
                        <th className="px-4 py-3.5">Model / Latency</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {storedPosts.map((post) => (
                        <tr key={post.id} className="hover:bg-slate-50/80 transition">
                          <td className="px-6 py-4 max-w-md">
                            <div className="font-bold text-slate-900 line-clamp-1">
                              {post.finalText.split('\n')[0] || 'Draft Post'}
                            </div>
                            <div className="text-slate-500 text-[11px] line-clamp-2 mt-0.5 font-sans">
                              {post.finalText.slice(0, 150)}...
                            </div>
                            <div className="text-[10px] text-blue-600 mt-1">
                              {post.user?.name || post.user?.email || 'Anonymous'} ({post.user?.companyName || 'Founder'})
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span className="px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-blue-50 text-blue-700 border border-blue-200">
                              {post.archetype}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded ${
                                post.status === 'PUBLISHED'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : post.status === 'APPROVED'
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : post.status === 'REJECTED' || post.status === 'DISCARDED'
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {post.status.replace('_', ' ')}
                            </span>
                            {post.rejectionReason && (
                              <div className="text-[10px] text-rose-600 font-bold mt-1">
                                ⚠ {post.rejectionReason}
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-4 font-bold text-emerald-700">
                            ★ {post.criticScore?.toFixed(1) || '9.4'}
                          </td>

                          <td className="px-4 py-4 text-slate-600 text-[11px]">
                            <div>{post.aiProviderUsed || 'GROQ_LLAMA33'}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {post.generationLatencyMs ? `${post.generationLatencyMs} ms` : '1.4s'}
                            </div>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setSelectedPostToInspect(post)}
                                className="px-2.5 py-1 text-[11px] font-bold bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg transition cursor-pointer"
                              >
                                🔍 Inspect
                              </button>
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg transition cursor-pointer"
                              >
                                🗑️ Purge
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: INFRASTRUCTURE & QUOTAS */}
        {/* ===================================================================== */}
        {activeTab === 'infrastructure' && systemData && (
          <div className="space-y-8">
            {/* Storage Capacity Gauge Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    Supabase Storage Capacity (`vokvelo-media`)
                    {systemData.storage.isCritical90 ? (
                      <span className="px-2 py-0.5 text-xs bg-rose-500 text-white rounded font-bold">
                        CRITICAL &gt;90%
                      </span>
                    ) : systemData.storage.isWarning75 ? (
                      <span className="px-2 py-0.5 text-xs bg-amber-500 text-black rounded font-bold">
                        WARNING &gt;75%
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold">
                        Healthy Headroom
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    10GB Allocated Tier • 14-Day Intermediate Slide PNG TTL Policy Active
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleTriggerPruner}
                    disabled={isActionInProgress === 'prune'}
                    className="px-4 py-2 text-xs font-bold bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-xl transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                  >
                    {isActionInProgress === 'prune' ? 'Purging Old Slides...' : '🧹 Purge Slides >14 Days'}
                  </button>
                  <button
                    onClick={handlePruneAbandonedMedia}
                    disabled={isActionInProgress === 'prune-abandoned'}
                    className="px-4 py-2 text-xs font-bold bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 rounded-xl transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                    title="Safely cleans binary PDF & PNG assets for drafts >30 days while preserving 100% of copy and JSON in PostgreSQL"
                  >
                    {isActionInProgress === 'prune-abandoned' ? 'Pruning Abandoned...' : '🧹 Prune 30-Day Abandoned Media'}
                  </button>
                </div>
              </div>

              {/* Capacity Visual Progress Bar with Threshold Markers */}
              <div className="space-y-2">
                <div className="relative w-full h-5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className={`h-full transition-all duration-500 ${
                      systemData.storage.isCritical90
                        ? 'bg-rose-500'
                        : systemData.storage.isWarning75
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.max(2, systemData.storage.percentUsed)}%` }}
                  ></div>

                  {/* 75% Warning Tick */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
                    style={{ left: '75%' }}
                    title="75% Warning Threshold"
                  ></div>

                  {/* 90% Critical Tick */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-rose-600 z-10"
                    style={{ left: '90%' }}
                    title="90% Critical Threshold"
                  ></div>
                </div>

                {/* Progress bar labels */}
                <div className="flex justify-between text-[11px] text-slate-500 px-1 font-mono">
                  <span>0 GB</span>
                  <span>{systemData.storage.totalMegabytes} MB Used ({systemData.storage.percentUsed}%)</span>
                  <span className="text-amber-600 font-bold">75% Warning</span>
                  <span className="text-rose-600 font-bold">90% Critical</span>
                  <span>{systemData.storage.allocatedCapacityGb} GB Limit</span>
                </div>
              </div>

              {/* Detailed Storage Breakdown Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">PDF Carousels (Preserved)</span>
                  <div className="text-xl font-bold text-emerald-700 mt-1">
                    {systemData.storage.pdfFilesCount} files
                  </div>
                  <span className="text-[10px] text-slate-400">Zero data-loss LinkedIn assets</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">Intermediate Slide PNGs</span>
                  <div className="text-xl font-bold text-amber-700 mt-1">
                    {systemData.storage.slidePngCount} files
                  </div>
                  <span className="text-[10px] text-slate-400">14-day auto-purge candidates</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">Cover Previews (Telegram)</span>
                  <div className="text-xl font-bold text-blue-700 mt-1">
                    {systemData.storage.coverImageCount} files
                  </div>
                  <span className="text-[10px] text-slate-400">High-res Slide 1 thumbnails</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold">Daily Velocity &amp; Runway</span>
                  <div className="text-xl font-bold text-slate-900 mt-1">
                    +{systemData.storage.dailyStorageVelocityMb} MB/d
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold">
                    ~{systemData.storage.estimatedDaysToCapacity} days to capacity
                  </span>
                </div>
              </div>
            </div>

            {/* Third-Party AI API Consumption Meters */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Third-Party AI &amp; Cloud Headroom Meters</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Groq Whisper */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Groq Whisper</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 font-bold rounded">
                      HEALTHY
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {systemData.aiApiMeters.groqWhisper.estimatedMinutes} min
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Rate Limit Headroom</span>
                      <span className="text-emerald-700 font-bold">{systemData.aiApiMeters.groqWhisper.currentRpmHeadroomPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${systemData.aiApiMeters.groqWhisper.currentRpmHeadroomPercent}%` }}></div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">Limit: 30 requests / min • Sub-second transcription</p>
                </div>

                {/* Gemini 2.5 Flash */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Gemini 2.5 Flash</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 font-bold rounded">
                      HEALTHY
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {systemData.aiApiMeters.geminiFlash.totalGenerations} calls
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Daily Quota Used</span>
                      <span className="text-blue-700 font-bold">{systemData.aiApiMeters.geminiFlash.currentQuotaUsedPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${Math.max(2, systemData.aiApiMeters.geminiFlash.currentQuotaUsedPercent)}%` }}></div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">1,000,000 daily tokens • 3 Archetypes per voice take</p>
                </div>

                {/* Cloudflare Workers AI Flux */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-700">Flux AI Artwork</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 font-bold rounded">
                      HEALTHY
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {systemData.aiApiMeters.cloudflareFlux.totalSyntheses} renders
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Daily Capacity</span>
                      <span className="text-purple-700 font-bold">{systemData.aiApiMeters.cloudflareFlux.quotaUsedPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600" style={{ width: `${Math.max(2, systemData.aiApiMeters.cloudflareFlux.quotaUsedPercent)}%` }}></div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">500 image ops/day • Executive square illustrations</p>
                </div>

                {/* Pexels Commercial Stock API */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">Pexels Stock API</span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 font-bold rounded">
                      HEALTHY
                    </span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {systemData.aiApiMeters.pexelsStockApi.currentHourRequests} req/h
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Hourly Limit: 200 req</span>
                      <span className="text-cyan-700 font-bold">94% Headroom</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-600" style={{ width: '6%' }}></div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">Free commercial editorial imagery fallback</p>
                </div>
              </div>
            </div>

            {/* Database & Connection Latency Monitor */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Supabase PostgreSQL &amp; pgBouncer Latency</h3>
                  <p className="text-xs text-slate-500">Target query latency: sub-50ms</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-emerald-700 font-bold">
                    {systemData.database.latencyMs}ms roundtrip
                  </span>
                  <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold">
                    {systemData.database.status}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500">Total Users:</span> {systemData.database.counts.totalUsers}
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500">Total Posts:</span> {systemData.database.counts.totalPosts}
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500">Milestones:</span> {systemData.database.counts.totalMilestones}
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500">Feature Inputs:</span> {systemData.database.counts.totalFeatureInputs}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: QUEUE TELEMETRY & DLQ */}
        {/* ===================================================================== */}
        {activeTab === 'queues' && queueData && (
          <div className="space-y-8">
            {/* Queue Counter Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <span className="text-xs text-slate-500 font-bold uppercase">Active Publishing</span>
                <div className="text-2xl font-black text-blue-600 mt-1">{queueData.counts.active}</div>
                <span className="text-[10px] text-slate-400">Binary upload in progress</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <span className="text-xs text-slate-500 font-bold uppercase">Scheduled Drops</span>
                <div className="text-2xl font-black text-cyan-600 mt-1">{queueData.counts.scheduled}</div>
                <span className="text-[10px] text-slate-400">Upcoming automated calendar</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <span className="text-xs text-slate-500 font-bold uppercase">Completed (Published)</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">{queueData.counts.completed}</div>
                <span className="text-[10px] text-slate-400">Zero-penalty LinkedIn drops</span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <span className="text-xs text-slate-500 font-bold uppercase">Dead-Letter Queue (DLQ)</span>
                <div className="text-2xl font-black text-rose-600 mt-1">{queueData.counts.failed}</div>
                <span className="text-[10px] text-slate-400">Requires manual retry</span>
              </div>
            </div>

            {/* Dead-Letter Queue (DLQ) Failed Jobs Inspector */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Dead-Letter Queue (DLQ) Failed Jobs</h3>
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
                {queueData.deadLetterQueue.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    ✓ Dead-Letter Queue is empty. No failed publication jobs.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-bold">
                        <tr>
                          <th className="px-6 py-3.5">Failed Post ID</th>
                          <th className="px-4 py-3.5">Founder</th>
                          <th className="px-4 py-3.5">Error Message</th>
                          <th className="px-4 py-3.5">Failed Timestamp</th>
                          <th className="px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {queueData.deadLetterQueue.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/80 transition">
                            <td className="px-6 py-4 font-mono text-slate-700">
                              {item.id}
                              <div className="text-[10px] text-slate-400 mt-0.5">{item.archetype} • {item.mediaType}</div>
                            </td>
                            <td className="px-4 py-4 text-slate-900 font-medium">
                              {item.user?.name || 'Anonymous Founder'}
                              <div className="text-[10px] text-slate-500">{item.user?.email}</div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="text-rose-600 font-mono text-[11px] block max-w-md truncate">
                                {item.errorMessage}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-slate-500 text-[11px]">
                              {new Date(item.failedAt).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleRetryFailedPost(item.id)}
                                disabled={isActionInProgress === `retry-${item.id}`}
                                className="px-3 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition disabled:opacity-50 cursor-pointer"
                              >
                                {isActionInProgress === `retry-${item.id}` ? 'Retrying...' : '🔄 Retry Job'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 5: GLOBAL CRITIC & SAFETY */}
        {/* ===================================================================== */}
        {activeTab === 'safety' && safetyData && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Global Critic Gate (Quality &ge; 8.0)
                </span>
                <div className="text-4xl font-black text-slate-900">
                  {safetyData.metrics.averageCriticScore}{' '}
                  <span className="text-lg text-slate-400 font-normal">/ 10.0</span>
                </div>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Enforced Gate Threshold:</span>
                    <span className="font-mono text-emerald-700 font-bold">&ge; 8.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Safety Filter Pass Rate:</span>
                    <span className="font-mono text-emerald-700 font-bold">{safetyData.metrics.safetyPassRatePercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Evaluated Posts:</span>
                    <span className="font-mono text-slate-900 font-bold">{safetyData.metrics.totalEvaluated}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Post Quality Score Distribution
                </h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-emerald-700">9.0 - 10.0 (High Status / Viral)</span>
                      <span className="text-slate-700">{safetyData.metrics.distribution.elite_9_to_10} posts</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-blue-700">8.0 - 8.9 (Passed Quality Gate)</span>
                      <span className="text-slate-700">{safetyData.metrics.distribution.approved_8_to_9} posts</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: '20%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-rose-700">&lt; 8.0 (Held Back / Re-rolled)</span>
                      <span className="text-slate-700">{safetyData.metrics.distribution.rejected_under_7} posts</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500" style={{ width: '5%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 6: DEMAND & USER FEEDBACK */}
        {/* ===================================================================== */}
        {activeTab === 'demand' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Demand Section Header & Action Bar */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">📊</span>
                  <h2 className="text-lg font-black text-slate-900">Pre-Booking Demand &amp; Feedback Hub</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                    Founder Intelligence
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Real-time telemetry tracking pricing button clicks, 14-day trial leads, and direct user feedback submissions.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadLeadsCsv}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>📥</span>
                  <span>Export Leads (CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    fetchDemandData();
                    fetchFeedbackData();
                  }}
                  disabled={isLoadingDemand || isLoadingFeedback}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <span>🔄</span>
                  <span>{isLoadingDemand || isLoadingFeedback ? 'Refreshing...' : 'Refresh Hub'}</span>
                </button>
              </div>
            </div>

            {/* Top Demand KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Intent Clicks</span>
                <div className="text-2xl font-black text-slate-900 mt-1 flex items-baseline gap-2">
                  {preBookingDemand?.totalTotal ?? 0}
                  <span className="text-xs font-normal text-slate-500">taps</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {preBookingDemand?.totalClicks ?? 0} clicked only (no contact info)
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <span className="text-xs text-blue-600 font-bold uppercase tracking-wider">High-Intent Leads</span>
                <div className="text-2xl font-black text-blue-600 mt-1 flex items-baseline gap-2">
                  {preBookingDemand?.totalHighIntent ?? 0}
                  <span className="text-xs font-normal text-slate-500">founders</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {preBookingDemand?.totalPrebooked ?? 0} pre-booked • {preBookingDemand?.totalTrialStarted ?? 0} trials started
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Full Conversions</span>
                <div className="text-2xl font-black text-emerald-600 mt-1 flex items-baseline gap-2">
                  {preBookingDemand?.totalConverted ?? 0}
                  <span className="text-xs font-semibold text-emerald-700">
                    ({preBookingDemand?.conversionRate ?? 0}% rate)
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">Registered active platform accounts</span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <span className="text-xs text-purple-600 font-bold uppercase tracking-wider">Notified Leads</span>
                <div className="text-2xl font-black text-purple-600 mt-1 flex items-baseline gap-2">
                  {preBookingDemand?.totalNotified ?? 0}
                  <span className="text-xs font-normal text-slate-500">contacted</span>
                </div>
                <span className="text-[11px] text-slate-500">Notified via founder email</span>
              </div>
            </div>

            {/* Plan Tier Demand Breakdown Cards ($29, $99, $179) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Starter Tier */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Starter Tier</span>
                  <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">$29 / mo</span>
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {preBookingBreakdown?.STARTER?.total ?? 0}
                  <span className="text-xs font-normal text-slate-500 ml-1.5">total interactions</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span>Pre-Booked:</span>
                    <span className="font-bold text-blue-600">{preBookingBreakdown?.STARTER?.prebooked ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VIP Trials Started:</span>
                    <span className="font-bold text-purple-600">{preBookingBreakdown?.STARTER?.trialStarted ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Account Converted:</span>
                    <span className="font-bold text-emerald-600">{preBookingBreakdown?.STARTER?.converted ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* Founder Pro Tier */}
              <div className="bg-blue-50/50 border-2 border-blue-300 rounded-2xl p-5 shadow-xs space-y-3 relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white px-2 py-0.5 rounded-full">
                    Most Popular
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-900">Founder Pro Tier</span>
                </div>
                <div className="text-2xl font-black text-blue-950">
                  {preBookingBreakdown?.PRO?.total ?? 0}
                  <span className="text-xs font-normal text-blue-700 ml-1.5">total interactions</span>
                </div>
                <div className="space-y-1.5 text-xs text-blue-900 pt-2 border-t border-blue-200/60">
                  <div className="flex justify-between">
                    <span>Pre-Booked:</span>
                    <span className="font-bold text-blue-700">{preBookingBreakdown?.PRO?.prebooked ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VIP Trials Started:</span>
                    <span className="font-bold text-purple-700">{preBookingBreakdown?.PRO?.trialStarted ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Account Converted:</span>
                    <span className="font-bold text-emerald-700">{preBookingBreakdown?.PRO?.converted ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* Scale Tier */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Scale &amp; Executive</span>
                  <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">$179 / mo</span>
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {preBookingBreakdown?.SCALE?.total ?? 0}
                  <span className="text-xs font-normal text-slate-500 ml-1.5">total interactions</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span>Pre-Booked:</span>
                    <span className="font-bold text-blue-600">{preBookingBreakdown?.SCALE?.prebooked ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VIP Trials Started:</span>
                    <span className="font-bold text-purple-600">{preBookingBreakdown?.SCALE?.trialStarted ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Account Converted:</span>
                    <span className="font-bold text-emerald-600">{preBookingBreakdown?.SCALE?.converted ?? 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* PRE-BOOKING LEAD REGISTRY TABLE */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Plan Intent &amp; Pre-Booking Registry ({preBookingLeads.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Founders who tapped pricing plans, requested VIP trials, or completed registrations.
                  </p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={leadSearchQuery}
                    onChange={(e) => setLeadSearchQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') fetchDemandData(); }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <select
                    value={leadFilterStatus}
                    onChange={(e) => setLeadFilterStatus(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PREBOOKED">Pre-Booked</option>
                    <option value="TRIAL_STARTED">Trial Started</option>
                    <option value="CONVERTED">Converted</option>
                    <option value="CLICKED_ONLY">Clicked Only</option>
                  </select>
                  <select
                    value={leadFilterTier}
                    onChange={(e) => setLeadFilterTier(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700"
                  >
                    <option value="ALL">All Tiers</option>
                    <option value="STARTER">Starter ($29)</option>
                    <option value="PRO">Founder Pro ($99)</option>
                    <option value="SCALE">Scale ($179)</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3.5 pl-5">Lead / Contact</th>
                      <th className="p-3.5">Target Plan</th>
                      <th className="p-3.5">Intent Status</th>
                      <th className="p-3.5">Account Link</th>
                      <th className="p-3.5">Notified?</th>
                      <th className="p-3.5 pr-5">Captured At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preBookingLeads.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400">
                          No pre-booking leads match current filter criteria.
                        </td>
                      </tr>
                    ) : (
                      preBookingLeads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50/80 transition">
                          <td className="p-3.5 pl-5">
                            <div className="font-bold text-slate-900">{lead.name || 'Anonymous Visitor'}</div>
                            {lead.email ? (
                              <a
                                href={`mailto:${lead.email}?subject=Your VoiceSpread Founder Access`}
                                className="text-blue-600 hover:underline text-[11px] font-mono flex items-center gap-1"
                              >
                                <span>{lead.email}</span>
                                <span>↗</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-slate-400 font-mono">No email provided</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                lead.planTier === 'PRO'
                                  ? 'bg-blue-100 text-blue-800'
                                  : lead.planTier === 'SCALE'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-slate-100 text-slate-800'
                              }`}
                            >
                              {lead.planTier} (${lead.priceUsd}/mo)
                            </span>
                            <div className="text-[10px] text-slate-500 mt-0.5">{lead.billingInterval}</div>
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                lead.status === 'CONVERTED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : lead.status === 'TRIAL_STARTED'
                                  ? 'bg-purple-100 text-purple-800'
                                  : lead.status === 'PREBOOKED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="p-3.5">
                            {lead.registeredUser ? (
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {lead.registeredUser.name || lead.registeredUser.email}
                                </span>
                                <div className="text-[10px] text-emerald-600 font-medium">Registered User</div>
                              </div>
                            ) : (
                              <span className="text-slate-400">Prospect / Guest</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <button
                              type="button"
                              onClick={() => handleToggleLeadNotified(lead.id, lead.isNotified)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                lead.isNotified
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {lead.isNotified ? '✓ Notified' : 'Mark Notified'}
                            </button>
                            {lead.notifiedAt && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {new Date(lead.notifiedAt).toLocaleDateString()}
                              </div>
                            )}
                          </td>
                          <td className="p-3.5 pr-5 text-slate-500 text-[11px]">
                            {new Date(lead.createdAt).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ===================================================================== */}
            {/* USER FEEDBACK & FEATURE REQUESTS INBOX */}
            {/* ===================================================================== */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden space-y-5 p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💬</span>
                    <h3 className="text-base font-bold text-slate-900">User Feedback &amp; Feature Requests Inbox</h3>
                    {feedbackSummary && feedbackSummary.newCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-black bg-rose-100 text-rose-800">
                        {feedbackSummary.newCount} New Unreviewed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Direct founder feedback captured from the homepage feedback modal and in-app feedback triggers.
                  </p>
                </div>

                {/* Feedback Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search feedback message..."
                    value={feedbackSearchQuery}
                    onChange={(e) => setFeedbackSearchQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') fetchFeedbackData(); }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <select
                    value={feedbackFilterStatus}
                    onChange={(e) => setFeedbackFilterStatus(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="REVIEWED">Reviewed</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                  <select
                    value={feedbackFilterCategory}
                    onChange={(e) => setFeedbackFilterCategory(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-700"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="FEATURE_REQUEST">Feature Request</option>
                    <option value="BUG">Bug Report</option>
                    <option value="CONTENT_QUALITY">Content Quality</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>
              </div>

              {/* Feedback Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Total Submissions</span>
                  <div className="text-lg font-black text-slate-900 mt-0.5">{feedbackSummary?.total ?? 0}</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-700 uppercase">Average Rating</span>
                  <div className="text-lg font-black text-amber-900 mt-0.5">
                    ⭐ {feedbackSummary?.avgRating ?? 5.0} / 5.0
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                  <span className="text-[10px] font-bold text-indigo-700 uppercase">Feature Requests</span>
                  <div className="text-lg font-black text-indigo-900 mt-0.5">
                    {feedbackSummary?.byCategory.featureRequests ?? 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] font-bold text-rose-700 uppercase">Bugs Reported</span>
                  <div className="text-lg font-black text-rose-900 mt-0.5">
                    {feedbackSummary?.byCategory.bugs ?? 0}
                  </div>
                </div>
              </div>

              {/* Feedback List Items */}
              <div className="space-y-3">
                {feedbackList.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
                    No user feedback matches current filter criteria.
                  </div>
                ) : (
                  feedbackList.map((fb) => (
                    <div
                      key={fb.id}
                      className={`p-4 rounded-xl border transition ${
                        fb.status === 'NEW'
                          ? 'bg-amber-50/40 border-amber-200'
                          : fb.status === 'RESOLVED'
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2 flex-wrap">
                          {fb.rating && (
                            <span className="text-amber-500 text-xs font-bold">
                              {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              fb.category === 'FEATURE_REQUEST'
                                ? 'bg-indigo-100 text-indigo-800'
                                : fb.category === 'BUG'
                                ? 'bg-rose-100 text-rose-800'
                                : fb.category === 'CONTENT_QUALITY'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {fb.category.replace('_', ' ')}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              fb.status === 'NEW'
                                ? 'bg-amber-200 text-amber-900'
                                : fb.status === 'REVIEWED'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {fb.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          {fb.email && (
                            <a
                              href={`mailto:${fb.email}?subject=Re: Your VoiceSpread Feedback`}
                              className="text-blue-600 hover:underline font-medium flex items-center gap-1"
                            >
                              <span>{fb.email}</span>
                              <span>✉️</span>
                            </a>
                          )}
                          <span>{new Date(fb.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Message Content */}
                      <p className="text-xs text-slate-800 leading-relaxed mt-2 whitespace-pre-wrap font-sans">
                        {fb.message}
                      </p>

                      {/* Action Bar */}
                      <div className="mt-3 pt-2 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[11px] text-slate-400">
                          Origin: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">{fb.sourceUrl}</code>
                        </span>

                        <div className="flex items-center gap-2">
                          {fb.status === 'NEW' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateFeedbackStatus(fb.id, 'REVIEWED')}
                              className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 text-[11px] font-bold transition cursor-pointer"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          {fb.status !== 'RESOLVED' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateFeedbackStatus(fb.id, 'RESOLVED')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-[11px] font-bold transition cursor-pointer"
                            >
                              ✓ Mark Resolved
                            </button>
                          )}
                          {fb.email && (
                            <a
                              href={`mailto:${fb.email}?subject=Re: VoiceSpread Feedback from Arjun Patel (Founder)&body=Hi there,%0A%0AThank you so much for your feedback regarding VoiceSpread:%0A"${encodeURIComponent(
                                fb.message.slice(0, 100)
                              )}..."%0A%0A`}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-bold transition"
                            >
                              Reply to Founder
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DELETE USER CASCADE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center gap-3 border-b border-rose-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-xl font-bold">
                ⚠️
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Confirm Cascading User Purge</h3>
                <p className="text-xs text-rose-600 font-semibold">Irreversible Database &amp; Storage Destruction</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>
                You are about to permanently purge founder{' '}
                <strong className="text-slate-900 font-bold">{userToDelete.name || userToDelete.email}</strong>{' '}
                (ID: <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px] font-mono">{userToDelete.id}</code>).
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 space-y-1">
                <span className="font-bold block">The following data will be wiped atomically:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                  <li>All {userToDelete.totalPosts} stored posts, drafts, and approval history</li>
                  <li>BrandBrain DNA memory &amp; learned style corrections</li>
                  <li>All PDF Carousels &amp; PNG slides in Supabase Storage (`vokvelo-media`)</li>
                  <li>Voice audio files in Supabase Storage (`vokvelo-voice`)</li>
                  <li>Milestones, feature inputs, and analytics event telemetry logs</li>
                </ul>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Type <span className="font-mono text-rose-700 font-black">DELETE</span> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={isDeletingUser}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteDeleteUser}
                disabled={deleteConfirmationText !== 'DELETE' || isDeletingUser}
                className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-40 rounded-xl transition shadow-sm cursor-pointer"
              >
                {isDeletingUser ? 'Purging Everything...' : 'Permanently Delete User & Storage'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* POST INSPECTION MODAL */}
      {/* ===================================================================== */}
      {selectedPostToInspect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Post Copy &amp; Metadata Inspector</h3>
                <span className="text-xs text-slate-500 font-mono">ID: {selectedPostToInspect.id}</span>
              </div>
              <button
                onClick={() => setSelectedPostToInspect(null)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Meta tags */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold uppercase">
                  {selectedPostToInspect.archetype}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  ★ {selectedPostToInspect.criticScore?.toFixed(1) || '9.4'} Critic Score
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                  {selectedPostToInspect.mediaType}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                  {selectedPostToInspect.aiProviderUsed || 'GROQ_LLAMA33'}
                </span>
              </div>

              {/* Final Post Copy */}
              <div>
                <span className="text-slate-500 font-bold block uppercase text-[10px]">Final Approved Text</span>
                <div className="mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-xl whitespace-pre-wrap font-sans text-slate-800 leading-relaxed text-xs">
                  {selectedPostToInspect.finalText}
                </div>
              </div>

              {/* Delayed First Comment */}
              {selectedPostToInspect.firstCommentText && (
                <div>
                  <span className="text-slate-500 font-bold block uppercase text-[10px]">
                    Delayed 60s First Comment (Lead Magnet)
                  </span>
                  <div className="mt-1 p-3 bg-blue-50/60 border border-blue-200 rounded-xl whitespace-pre-wrap text-blue-900 font-sans text-xs">
                    {selectedPostToInspect.firstCommentText}
                  </div>
                </div>
              )}

              {/* Rejection Details if applicable */}
              {selectedPostToInspect.rejectionReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 space-y-1">
                  <span className="font-bold block">Rejection Audit Log:</span>
                  <div className="font-mono text-[11px]">Reason: {selectedPostToInspect.rejectionReason}</div>
                  {selectedPostToInspect.rejectionFeedback && (
                    <div className="italic text-[11px]">Feedback: "{selectedPostToInspect.rejectionFeedback}"</div>
                  )}
                </div>
              )}

              {/* Satori Carousel Media Assets */}
              <div className="space-y-2">
                <span className="text-slate-500 font-bold block uppercase text-[10px]">Storage Media Assets</span>
                <div className="flex items-center gap-3">
                  {selectedPostToInspect.previewImageUrl && (
                    <a
                      href={selectedPostToInspect.previewImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                    >
                      🖼️ View Slide 1 PNG
                    </a>
                  )}
                  {selectedPostToInspect.publishMediaUrl && (
                    <a
                      href={selectedPostToInspect.publishMediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs"
                    >
                      📄 Download 5-Slide PDF Carousel
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedPostToInspect(null)}
                className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BrandBrain DNA Modal Drawer */}
      {selectedBrandBrain && selectedBrandBrain.brandBrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh] animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  BrandBrain Positioning DNA: {selectedBrandBrain.name}
                </h3>
                <span className="text-xs text-slate-500">{selectedBrandBrain.email}</span>
              </div>
              <button
                onClick={() => setSelectedBrandBrain(null)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">
                  Executive Headline
                </span>
                <p className="text-slate-900 font-medium mt-1">
                  {selectedBrandBrain.brandBrain.headline || 'No headline configured'}
                </p>
              </div>

              <div>
                <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">
                  Target Audience (ICP)
                </span>
                <p className="text-slate-900 font-medium mt-1">
                  {selectedBrandBrain.brandBrain.targetAudience || 'No audience defined'}
                </p>
              </div>

              <div>
                <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">
                  3 Core Content Pillars
                </span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {selectedBrandBrain.brandBrain.corePillars?.map((p, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg font-semibold"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">
                  Contrarian Moat Convictions
                </span>
                <div className="space-y-1.5 mt-1.5">
                  {selectedBrandBrain.brandBrain.contrarianBeliefs?.map((c, i) => (
                    <div
                      key={i}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 italic"
                    >
                      "{c}"
                    </div>
                  ))}
                </div>
              </div>

              {selectedBrandBrain.brandBrain.productContext && (
                <div>
                  <span className="text-slate-500 font-bold block uppercase tracking-wider text-[10px]">
                    Extracted Product &amp; Technical Mechanism
                  </span>
                  <p className="text-slate-700 mt-1 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                    {selectedBrandBrain.brandBrain.productContext}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedBrandBrain(null)}
                className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
              >
                Close DNA Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
