'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { VoiceSpreadLogo } from '@/components/VoiceSpreadLogo';
import { getHolidaysForRegion, FestiveHoliday } from '@/lib/festive-engine';
import { OnboardingStepTracker } from '@/components/onboarding/OnboardingStepTracker';
import { Step1CompanyGrounding, LogoPlacement } from '@/components/onboarding/Step1CompanyGrounding';
import { Step2BrandBrain } from '@/components/onboarding/Step2BrandBrain';
import { Step3AutopilotCadence } from '@/components/onboarding/Step3AutopilotCadence';
import { Step4TelegramPairing } from '@/components/onboarding/Step4TelegramPairing';

export default function OnboardingWizardPage() {
  // Wizard Navigation: Step 1 to Step 4
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Company Grounding States
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [blogUrl, setBlogUrl] = useState('');
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>('');
  const [logoPlacement, setLogoPlacement] = useState<LogoPlacement>('TOP_LEFT');
  const [logoInputMode, setLogoInputMode] = useState<'upload' | 'url'>('upload');
  const [isExtractingBrand, setIsExtractingBrand] = useState(false);

  // Step 2: Voice & Positioning DNA States
  const [headline, setHeadline] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [availablePillars, setAvailablePillars] = useState<string[]>([
    'AI Architecture & Systems',
    'Founder-Led Growth',
    'High-Retention Engineering',
    'Bootstrapping to $1M ARR',
  ]);
  const [selectedPillars, setSelectedPillars] = useState<string[]>([
    'AI Architecture & Systems',
    'Founder-Led Growth',
    'High-Retention Engineering',
  ]);
  const [customPillarInput, setCustomPillarInput] = useState('');

  const [availableContrarians, setAvailableContrarians] = useState<string[]>([
    'Zero-signup sandboxes beat 14-day free trials.',
    'High-utility micro-tools convert 5x better than paid ads.',
    'Premature abstraction is worse than duplicate code.',
    'Distribution is 10x harder than building.',
  ]);
  const [selectedContrarians, setSelectedContrarians] = useState<string[]>([
    'Zero-signup sandboxes beat 14-day free trials.',
    'High-utility micro-tools convert 5x better than paid ads.',
  ]);
  const [customContrarianInput, setCustomContrarianInput] = useState('');

  const [targetCountry, setTargetCountry] = useState<string>('GLOBAL');
  const [festiveHolidays, setFestiveHolidays] = useState<FestiveHoliday[]>(() => getHolidaysForRegion('GLOBAL'));
  const [productContext, setProductContext] = useState('');
  const [writingDna, setWritingDna] = useState('');
  const [pastPostsSample, setPastPostsSample] = useState('');

  // Step 3: Execution Mode & Cadence Configuration (Strict Opt-In: starts in manual VOICE_TAKES mode)
  const [operatingMode, setOperatingMode] = useState<'VOICE_TAKES' | 'AUTOPILOT'>('VOICE_TAKES');
  const [approvalMode, setApprovalMode] = useState<'HIL' | 'AUTONOMOUS'>('HIL');
  const [cadence, setCadence] = useState<'MON_FRI' | 'MON_WED_FRI' | 'WEEKLY' | 'CUSTOM'>('MON_WED_FRI');
  const [customDays, setCustomDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [scheduleTime, setScheduleTime] = useState('07:00');
  const [publishTime, setPublishTime] = useState('09:30');
  const [timezone, setTimezone] = useState('UTC');

  // Step 4: Omnichannel & Platform Pairing States
  const [pairingLink, setPairingLink] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [qrCodeSvg, setQrCodeSvg] = useState<string | null>(null);
  const [telegramConnected, setTelegramConnected] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  // UI General States
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Auto-detect browser timezone
  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setTimezone(detected);
    } catch {
      // Fallback UTC
    }
  }, []);

  // Poll Telegram connection status when in Step 4
  useEffect(() => {
    if (currentStep !== 4 || telegramConnected) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/profile');
        if (!res.ok) return;
        const data = await res.json();
        if (data.user?.telegramConnected) {
          setTelegramConnected(true);
        }
        if (data.user?.linkedinConnected) {
          setLinkedinConnected(true);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentStep, telegramConnected]);

  // Load existing profile if user already exists
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/profile');
        if (!res.ok) return;
        const data = await res.json();
        if (data.user || data.brandBrain) {
          const brain = data.brandBrain || {};
          const user = data.user || {};

          if (brain.websiteUrl) setWebsiteUrl(brain.websiteUrl);
          if (brain.blogUrl) setBlogUrl(brain.blogUrl);
          if (brain.headline || user.headline) setHeadline(brain.headline || user.headline);
          if (brain.targetAudience) setTargetAudience(brain.targetAudience);
          if (brain.companyLogoUrl || user.companyLogoUrl) setCompanyLogoUrl(brain.companyLogoUrl || user.companyLogoUrl);
          if (brain.logoPlacement || user.logoPlacement) setLogoPlacement(brain.logoPlacement || user.logoPlacement);

          if (Array.isArray(brain.corePillars) && brain.corePillars.length > 0) {
            setSelectedPillars(brain.corePillars);
            setAvailablePillars((prev) => Array.from(new Set([...brain.corePillars, ...prev])));
          }

          if (Array.isArray(brain.contrarianBeliefs) && brain.contrarianBeliefs.length > 0) {
            setSelectedContrarians(brain.contrarianBeliefs);
            setAvailableContrarians((prev) => Array.from(new Set([...brain.contrarianBeliefs, ...prev])));
          }

          if (brain.productContext) setProductContext(brain.productContext);
          if (brain.writingDna) setWritingDna(brain.writingDna);

          if (user.targetCountry || brain.targetCountry) {
            const country = user.targetCountry || brain.targetCountry;
            setTargetCountry(country);
            if (Array.isArray(user.festiveHolidays) && user.festiveHolidays.length > 0) {
              setFestiveHolidays(user.festiveHolidays);
            } else if (Array.isArray(brain.festiveHolidays) && brain.festiveHolidays.length > 0) {
              setFestiveHolidays(brain.festiveHolidays);
            }
          }

          if (user.autopilotConfig) {
            const cfg = user.autopilotConfig;
            if (cfg.operatingMode) setOperatingMode(cfg.operatingMode);
            if (cfg.approvalMode) setApprovalMode(cfg.approvalMode);
            if (cfg.cadence) setCadence(cfg.cadence);
            if (cfg.customDays) setCustomDays(cfg.customDays);
            if (cfg.scheduleTime) setScheduleTime(cfg.scheduleTime);
            if (cfg.publishTime) setPublishTime(cfg.publishTime);
            if (cfg.timezone) setTimezone(cfg.timezone);
          }

          if (user.telegramConnected) setTelegramConnected(true);
          if (user.linkedinConnected) setLinkedinConnected(true);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    }
    loadProfile();
  }, []);

  // 1-Click Brand Extraction via Jina Reader in Step 1
  async function handleAutoExtractBrand(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!websiteUrl || !websiteUrl.trim().startsWith('http')) {
      setErrorMessage('Please enter a valid website URL starting with https://');
      return;
    }

    setIsExtractingBrand(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/onboarding/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteUrl: websiteUrl.trim(),
          blogUrl: blogUrl.trim() || undefined,
          currentHeadline: headline || undefined,
          targetAudience: targetAudience || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to extract brand context');
      }

      if (data.companyName) setCompanyName(data.companyName);
      if (data.tagline) setTagline(data.tagline);
      if (data.revisedHeadline) setHeadline(data.revisedHeadline);
      if (data.extractedIcp) setTargetAudience(data.extractedIcp);
      if (data.productContext) setProductContext(data.productContext);
      if (data.writingDna) setWritingDna(data.writingDna);

      if (Array.isArray(data.recommendedPillars) && data.recommendedPillars.length > 0) {
        setAvailablePillars(data.recommendedPillars);
        setSelectedPillars(data.recommendedPillars.slice(0, 3));
      }

      if (Array.isArray(data.contrarianBeliefs) && data.contrarianBeliefs.length > 0) {
        setAvailableContrarians(data.contrarianBeliefs);
        setSelectedContrarians(data.contrarianBeliefs.slice(0, 2));
      }

      setSuccessMessage('✨ Brand positioning and pills extracted from your website!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(`Brand extraction error: ${msg}`);
    } finally {
      setIsExtractingBrand(false);
    }
  }

  // Handle Logo File Upload
  function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCompanyLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  // Country Change for Festive Engine
  function handleCountryChange(newCountry: string) {
    setTargetCountry(newCountry);
    setFestiveHolidays(getHolidaysForRegion(newCountry));
  }

  function toggleHolidayEnabled(index: number) {
    setFestiveHolidays((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], enabled: !copy[index].enabled };
      return copy;
    });
  }

  // Pillar Chip Selection Toggle
  function togglePillar(pillar: string) {
    if (selectedPillars.includes(pillar)) {
      if (selectedPillars.length > 1) {
        setSelectedPillars(selectedPillars.filter((p) => p !== pillar));
      }
    } else {
      if (selectedPillars.length < 5) {
        setSelectedPillars([...selectedPillars, pillar]);
      }
    }
  }

  function addCustomPillar() {
    if (!customPillarInput.trim()) return;
    const p = customPillarInput.trim();
    if (!availablePillars.includes(p)) {
      setAvailablePillars([...availablePillars, p]);
    }
    if (!selectedPillars.includes(p) && selectedPillars.length < 5) {
      setSelectedPillars([...selectedPillars, p]);
    }
    setCustomPillarInput('');
  }

  // Contrarian Chip Selection Toggle
  function toggleContrarian(belief: string) {
    if (selectedContrarians.includes(belief)) {
      if (selectedContrarians.length > 1) {
        setSelectedContrarians(selectedContrarians.filter((b) => b !== belief));
      }
    } else {
      setSelectedContrarians([...selectedContrarians, belief]);
    }
  }

  function addCustomContrarian() {
    if (!customContrarianInput.trim()) return;
    const c = customContrarianInput.trim();
    if (!availableContrarians.includes(c)) {
      setAvailableContrarians([...availableContrarians, c]);
    }
    if (!selectedContrarians.includes(c)) {
      setSelectedContrarians([...selectedContrarians, c]);
    }
    setCustomContrarianInput('');
  }

  // Toggle Custom Day in Cadence
  function toggleCustomDay(day: string) {
    if (customDays.includes(day)) {
      if (customDays.length > 1) {
        setCustomDays(customDays.filter((d) => d !== day));
      }
    } else {
      setCustomDays([...customDays, day]);
    }
  }

  // Final Save and Transition to Step 4 (Pairing)
  async function handleCompleteAndProceedToPairing() {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const goldenSamples = pastPostsSample
        .split('\n\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 20)
        .slice(0, 3);

      const res = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: headline || `${companyName || 'Founder'} | Building B2B SaaS`,
          targetAudience: targetAudience || 'B2B Founders & Engineering Leaders',
          corePillars: selectedPillars.slice(0, 5),
          toneKeywords: ['Direct', 'Pragmatic', 'Contrarian', 'Technical'],
          contrarianBeliefs: selectedContrarians,
          websiteUrl: websiteUrl || undefined,
          blogUrl: blogUrl || undefined,
          productContext: productContext || undefined,
          writingDna: writingDna || undefined,
          goldenSamples,
          companyLogoUrl: companyLogoUrl || undefined,
          logoPlacement,
          targetCountry,
          festiveHolidays,
          autopilotConfig: {
            operatingMode,
            approvalMode,
            cadence,
            customDays,
            scheduleTime,
            publishTime,
            timezone,
            enabled: operatingMode === 'AUTOPILOT',
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to complete setup');
      }

      setPairingLink(data.telegramDeepLink);
      setPairingCode(data.code);
      if (data.qrCodeSvg) {
        setQrCodeSvg(data.qrCodeSvg);
      }
      setCurrentStep(4);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(`Setup error: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  }

  function copyPairingCode() {
    if (!pairingCode) return;
    navigator.clipboard.writeText(pairingCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-200/90 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <VoiceSpreadLogo iconOnly height={32} className="group-hover:scale-105 transition-transform" />
            <span className="font-extrabold text-base text-slate-900 tracking-tight">VoiceSpread</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Founder Setup
            </span>
          </Link>

          <Link href="/dashboard" className="text-xs font-bold text-slate-600 hover:text-slate-900 transition">
            Skip to Dashboard →
          </Link>
        </div>
      </header>

      {/* Main Wizard Form Container */}
      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 my-auto space-y-6">
        {/* Step Indicator Bar */}
        <OnboardingStepTracker currentStep={currentStep} setCurrentStep={setCurrentStep} />

        {/* Global Feedback Messages */}
        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-xl flex items-center justify-between shadow-xs">
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3.5 rounded-xl">
            {errorMessage}
          </div>
        )}

        {/* STEP 1: COMPANY GROUNDING */}
        {currentStep === 1 && (
          <Step1CompanyGrounding
            websiteUrl={websiteUrl}
            setWebsiteUrl={setWebsiteUrl}
            handleAutoExtractBrand={handleAutoExtractBrand}
            isExtractingBrand={isExtractingBrand}
            companyName={companyName}
            tagline={tagline}
            logoInputMode={logoInputMode}
            setLogoInputMode={setLogoInputMode}
            companyLogoUrl={companyLogoUrl}
            setCompanyLogoUrl={setCompanyLogoUrl}
            handleLogoFileChange={handleLogoFileChange}
            logoPlacement={logoPlacement}
            setLogoPlacement={setLogoPlacement}
            onContinue={() => setCurrentStep(2)}
          />
        )}

        {/* STEP 2: VOICE & POSITIONING DNA (1-CLICK AI PILLS) */}
        {currentStep === 2 && (
          <Step2BrandBrain
            headline={headline}
            setHeadline={setHeadline}
            targetAudience={targetAudience}
            setTargetAudience={setTargetAudience}
            selectedPillars={selectedPillars}
            availablePillars={availablePillars}
            togglePillar={togglePillar}
            customPillarInput={customPillarInput}
            setCustomPillarInput={setCustomPillarInput}
            addCustomPillar={addCustomPillar}
            selectedContrarians={selectedContrarians}
            availableContrarians={availableContrarians}
            toggleContrarian={toggleContrarian}
            customContrarianInput={customContrarianInput}
            setCustomContrarianInput={setCustomContrarianInput}
            addCustomContrarian={addCustomContrarian}
            targetCountry={targetCountry}
            handleCountryChange={handleCountryChange}
            festiveHolidays={festiveHolidays}
            toggleHolidayEnabled={toggleHolidayEnabled}
            onBack={() => setCurrentStep(1)}
            onContinue={() => setCurrentStep(3)}
          />
        )}

        {/* STEP 3: OPERATING MODE & CADENCE CONFIGURATION */}
        {currentStep === 3 && (
          <Step3AutopilotCadence
            operatingMode={operatingMode}
            setOperatingMode={setOperatingMode}
            approvalMode={approvalMode}
            setApprovalMode={setApprovalMode}
            cadence={cadence}
            setCadence={(val) => setCadence(val as any)}
            customDays={customDays}
            toggleCustomDay={toggleCustomDay}
            scheduleTime={scheduleTime}
            setScheduleTime={setScheduleTime}
            publishTime={publishTime}
            setPublishTime={setPublishTime}
            timezone={timezone}
            setTimezone={setTimezone}
            isSaving={isSaving}
            onBack={() => setCurrentStep(2)}
            onSave={handleCompleteAndProceedToPairing}
          />
        )}

        {/* STEP 4: OMNICHANNEL & PLATFORM PAIRING */}
        {currentStep === 4 && (
          <Step4TelegramPairing
            qrCodeSvg={qrCodeSvg || ''}
            pairingCode={pairingCode || ''}
            pairingLink={pairingLink || ''}
            codeCopied={codeCopied}
            copyPairingCode={copyPairingCode}
            telegramConnected={telegramConnected}
            linkedinConnected={linkedinConnected}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/50 py-6 text-center text-xs text-slate-500">
        <p>Go-Online Enterprise SaaS • Supabase PostgreSQL • Next.js 16 App Router</p>
      </footer>
    </div>
  );
}
