import React from 'react';

export interface FestiveHolidayItem {
  id: string;
  name: string;
  date: string;
  enabled: boolean;
}

interface Step2BrandBrainProps {
  headline: string;
  setHeadline: (val: string) => void;
  targetAudience: string;
  setTargetAudience: (val: string) => void;
  selectedPillars: string[];
  availablePillars: string[];
  togglePillar: (pillar: string) => void;
  customPillarInput: string;
  setCustomPillarInput: (val: string) => void;
  addCustomPillar: () => void;
  selectedContrarians: string[];
  availableContrarians: string[];
  toggleContrarian: (belief: string) => void;
  customContrarianInput: string;
  setCustomContrarianInput: (val: string) => void;
  addCustomContrarian: () => void;
  targetCountry: string;
  handleCountryChange: (countryKey: string) => void;
  festiveHolidays: FestiveHolidayItem[];
  toggleHolidayEnabled: (idx: number) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function Step2BrandBrain({
  headline,
  setHeadline,
  targetAudience,
  setTargetAudience,
  selectedPillars,
  availablePillars,
  togglePillar,
  customPillarInput,
  setCustomPillarInput,
  addCustomPillar,
  selectedContrarians,
  availableContrarians,
  toggleContrarian,
  customContrarianInput,
  setCustomContrarianInput,
  addCustomContrarian,
  targetCountry,
  handleCountryChange,
  festiveHolidays,
  toggleHolidayEnabled,
  onBack,
  onContinue,
}: Step2BrandBrainProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Founder Voice &amp; Positioning DNA</h2>
        <p className="text-xs text-slate-500 mt-1">
          Zero blank boxes. Click the AI-extracted pills below to toggle your core pillars and contrarian stances.
        </p>
      </div>

      {/* LinkedIn Headline */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Founder LinkedIn Headline
        </label>
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="e.g. Founder & Architect at VoiceSpread | Helping Tech Founders Scale Distribution"
          className="mt-1 block w-full rounded-xl bg-slate-50 border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none text-xs"
        />
      </div>

      {/* Target Audience ICP */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Target B2B Audience (ICP)
        </label>
        <input
          type="text"
          value={targetAudience}
          onChange={(e) => setTargetAudience(e.target.value)}
          placeholder="e.g. Series A Tech Founders, CTOs, and Engineering Leaders"
          className="mt-1 block w-full rounded-xl bg-slate-50 border border-slate-300 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none text-xs"
        />
      </div>

      {/* 1-Click AI Content Pillars (Interactive Chips) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Content Pillars ({selectedPillars.length} / 5 Selected)
          </label>
          <span className="text-[11px] text-blue-600 font-mono font-bold">1-Click Selection</span>
        </div>
        <p className="text-[11px] text-slate-500">
          Click pills to select up to 5 strategic pillars for your ghostwriter rotation:
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {availablePillars.map((pillar) => {
            const isSelected = selectedPillars.includes(pillar);
            return (
              <button
                key={pillar}
                type="button"
                onClick={() => togglePillar(pillar)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm border border-blue-600'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <span>{isSelected ? '✓' : '+'}</span>
                <span>{pillar}</span>
              </button>
            );
          })}
        </div>

        {/* Add Custom Pillar Inline */}
        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={customPillarInput}
            onChange={(e) => setCustomPillarInput(e.target.value)}
            placeholder="Or type a custom pillar..."
            className="flex-1 rounded-lg bg-slate-50 border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="button"
            onClick={addCustomPillar}
            disabled={!customPillarInput.trim()}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 disabled:opacity-40 transition cursor-pointer"
          >
            + Add
          </button>
        </div>
      </div>

      {/* 1-Click Contrarian Beliefs (Interactive Chips) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Contrarian Convictions &amp; Stances ({selectedContrarians.length} Active)
          </label>
          <span className="text-[11px] text-emerald-700 font-mono font-bold">Anti-Slop Fuel</span>
        </div>
        <p className="text-[11px] text-slate-500">
          VoiceSpread uses your contrarian convictions to actively reject bland AI clichés and inject visceral opinions:
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {availableContrarians.map((belief) => {
            const isSelected = selectedContrarians.includes(belief);
            return (
              <button
                key={belief}
                type="button"
                onClick={() => toggleContrarian(belief)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs font-bold'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <span className="mr-1">{isSelected ? '⚡' : '+'}</span>
                <span>{belief}</span>
              </button>
            );
          })}
        </div>

        {/* Add Custom Contrarian Belief */}
        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={customContrarianInput}
            onChange={(e) => setCustomContrarianInput(e.target.value)}
            placeholder="Or type a custom contrarian conviction..."
            className="flex-1 rounded-lg bg-slate-50 border border-slate-300 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="button"
            onClick={addCustomContrarian}
            disabled={!customContrarianInput.trim()}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 disabled:opacity-40 transition cursor-pointer"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Regional Festive Calendar Selection */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
            🌍 Target Regional Culture &amp; Festive Posts
          </label>
          <span className="text-[10px] text-slate-500 font-medium">Founder-confirmed</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { key: 'INDIA', label: 'India 🇮🇳' },
            { key: 'USA', label: 'USA 🇺🇸' },
            { key: 'CANADA', label: 'Canada 🇨🇦' },
            { key: 'UK', label: 'UK 🇬🇧' },
            { key: 'GLOBAL', label: 'Global 🌐' },
          ].map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => handleCountryChange(c.key)}
              className={`p-2 rounded-lg border text-xs font-bold transition text-center cursor-pointer ${
                targetCountry === c.key
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Holidays Checklist */}
        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 pt-1">
          {festiveHolidays.map((h, idx) => (
            <label
              key={h.id || idx}
              className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 text-xs cursor-pointer hover:bg-slate-100 transition shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={h.enabled}
                  onChange={() => toggleHolidayEnabled(idx)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span className="font-semibold text-slate-800">{h.name}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-semibold">{h.date}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Educational Quality Explainer */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed">
        <strong className="text-slate-900">Why this matters:</strong> VoiceSpread's Critic Agent uses your selected contrarian convictions to actively reject bland AI clichés (<em>"In today's fast-paced world..."</em>) and ensure every post sounds like an experienced operator with skin in the game.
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
          onClick={onContinue}
          className="flex-1 py-3.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue to Operating Mode &amp; Cadence</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

