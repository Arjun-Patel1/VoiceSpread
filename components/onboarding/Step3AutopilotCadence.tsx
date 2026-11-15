import React from 'react';

interface Step3AutopilotCadenceProps {
  operatingMode: 'VOICE_TAKES' | 'AUTOPILOT';
  setOperatingMode: (mode: 'VOICE_TAKES' | 'AUTOPILOT') => void;
  approvalMode: 'HIL' | 'AUTONOMOUS';
  setApprovalMode: (mode: 'HIL' | 'AUTONOMOUS') => void;
  cadence: string;
  setCadence: (val: string) => void;
  customDays: string[];
  toggleCustomDay: (day: string) => void;
  scheduleTime: string;
  setScheduleTime: (val: string) => void;
  publishTime: string;
  setPublishTime: (val: string) => void;
  timezone: string;
  setTimezone: (val: string) => void;
  isSaving: boolean;
  onBack: () => void;
  onSave: () => void;
}

export function Step3AutopilotCadence({
  operatingMode,
  setOperatingMode,
  approvalMode,
  setApprovalMode,
  cadence,
  setCadence,
  customDays,
  toggleCustomDay,
  scheduleTime,
  setScheduleTime,
  publishTime,
  setPublishTime,
  timezone,
  setTimezone,
  isSaving,
  onBack,
  onSave,
}: Step3AutopilotCadenceProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Execution Mode &amp; Cadence</h2>
        <p className="text-xs text-slate-500 mt-1">
          Choose how VoiceSpread generates and uploads your posts. All preferences can be modified or paused anytime in your dashboard.
        </p>
      </div>

      {/* Operating Mode Selector (Mode 1 vs Mode 2) */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Primary Execution Engine
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Mode 1: Spoken Voice Takes */}
          <button
            type="button"
            onClick={() => setOperatingMode('VOICE_TAKES')}
            className={`p-4 rounded-xl border text-left transition flex flex-col justify-between space-y-3 cursor-pointer ${
              operatingMode === 'VOICE_TAKES'
                ? 'bg-blue-50/40 border-blue-600 text-slate-900 shadow-sm ring-1 ring-blue-600'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎙️</span>
                <span className="text-sm font-bold text-slate-900">Mode 1: Spoken Voice Takes</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Record 30–60s voice notes on Telegram whenever inspiration strikes. VoiceSpread drafts 3 archetypes + 5-slide PDF carousel in 4s.
              </p>
            </div>
            <span className="text-[10px] font-mono text-blue-700 font-bold uppercase">
              On-Demand Founder Mic
            </span>
          </button>

          {/* Mode 2: Zero-Input Autopilot */}
          <button
            type="button"
            onClick={() => setOperatingMode('AUTOPILOT')}
            className={`p-4 rounded-xl border text-left transition flex flex-col justify-between space-y-3 cursor-pointer ${
              operatingMode === 'AUTOPILOT'
                ? 'bg-blue-50/40 border-blue-600 text-slate-900 shadow-sm ring-1 ring-blue-600'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚡</span>
                <span className="text-sm font-bold text-slate-900">Mode 2: Zero-Input Autopilot</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Passive trend mining continuously scans your niche discussions and drafts posts based on your company specs without typing a word.
              </p>
            </div>
            <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase">
              Autonomous Trend Scraping
            </span>
          </button>
        </div>
      </div>

      {/* If Mode 2: Option A vs Option B */}
      {operatingMode === 'AUTOPILOT' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
              Autopilot Approval Workflow
            </label>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Select how autopilot drafts are published once they pass the Critic Quality Gate (≥8.0):
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Option A: Human in the Loop */}
            <button
              type="button"
              onClick={() => setApprovalMode('HIL')}
              className={`p-3.5 rounded-xl border text-left transition space-y-1.5 cursor-pointer ${
                approvalMode === 'HIL'
                  ? 'bg-blue-50 border-blue-600 text-blue-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Option A: Human-in-the-Loop</span>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                  Recommended
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Draft arrives on your Telegram with full slide previews and a 1-tap `[Approve]` button before uploading.
              </p>
            </button>

            {/* Option B: 100% Autonomous */}
            <button
              type="button"
              onClick={() => setApprovalMode('AUTONOMOUS')}
              className={`p-3.5 rounded-xl border text-left transition space-y-1.5 cursor-pointer ${
                approvalMode === 'AUTONOMOUS'
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Option B: 100% Autonomous</span>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Zero Taps
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Posts automatically schedule and upload to LinkedIn on time if Critic Quality Score ≥8.0.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Question 1: Posting Cadence */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Question 1: Publishing Cadence
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setCadence('MON_FRI')}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              cadence === 'MON_FRI'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Mon to Fri</div>
            <div className="text-[10px] opacity-80 mt-0.5">5 posts / week</div>
          </button>

          <button
            type="button"
            onClick={() => setCadence('MON_WED_FRI')}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              cadence === 'MON_WED_FRI'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Mon / Wed / Fri</div>
            <div className="text-[10px] opacity-80 mt-0.5">3 posts (Optimal)</div>
          </button>

          <button
            type="button"
            onClick={() => setCadence('WEEKLY')}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              cadence === 'WEEKLY'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Once a Week</div>
            <div className="text-[10px] opacity-80 mt-0.5">Deep essay</div>
          </button>

          <button
            type="button"
            onClick={() => setCadence('CUSTOM')}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              cadence === 'CUSTOM'
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Custom Days</div>
            <div className="text-[10px] opacity-80 mt-0.5">Select days</div>
          </button>
        </div>

        {/* Custom Days Picker */}
        {cadence === 'CUSTOM' && (
          <div className="flex gap-2 pt-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleCustomDay(d)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  customDays.includes(d)
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Question 2: Timing & Timezone */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
          Question 2: Generation &amp; Upload Timings
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Generation Time */}
          <div>
            <span className="text-[11px] font-bold text-slate-700 block mb-1">
              A. Post Generation Time
            </span>
            <input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">When AI prepares draft</span>
          </div>

          {/* LinkedIn Publish Time */}
          <div>
            <span className="text-[11px] font-bold text-slate-700 block mb-1">
              B. LinkedIn Publish Time
            </span>
            <input
              type="time"
              value={publishTime}
              onChange={(e) => setPublishTime(e.target.value)}
              className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">When post goes live</span>
          </div>

          {/* Timezone */}
          <div>
            <span className="text-[11px] font-bold text-slate-700 block mb-1">
              Timezone (IANA)
            </span>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="e.g. Asia/Kolkata or America/New_York"
              className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Auto-detected browser timezone</span>
          </div>
        </div>
      </div>

      {/* Reassurance Banner */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed flex items-center gap-3">
        <span className="text-xl">🔒</span>
        <div>
          <strong className="text-slate-900">Full Control Guarantee:</strong> All schedule times, cadence, and approval modes can be modified, switched to Human-in-the-Loop, or paused at any moment in your dashboard.
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-3 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 py-3.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSaving ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Saving BrandBrain &amp; Schedule...</span>
            </>
          ) : (
            <>
              <span>Save &amp; Proceed to Telegram Pairing</span>
              <span>→</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

