import React from 'react';

export type LogoPlacement = 'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE';

interface Step1CompanyGroundingProps {
  websiteUrl: string;
  setWebsiteUrl: (url: string) => void;
  handleAutoExtractBrand: () => void;
  isExtractingBrand: boolean;
  companyName: string;
  tagline: string;
  logoInputMode: 'upload' | 'url';
  setLogoInputMode: (mode: 'upload' | 'url') => void;
  companyLogoUrl: string;
  setCompanyLogoUrl: (url: string) => void;
  handleLogoFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  logoPlacement: LogoPlacement;
  setLogoPlacement: (pos: LogoPlacement) => void;
  onContinue: () => void;
}

export function Step1CompanyGrounding({
  websiteUrl,
  setWebsiteUrl,
  handleAutoExtractBrand,
  isExtractingBrand,
  companyName,
  tagline,
  logoInputMode,
  setLogoInputMode,
  companyLogoUrl,
  setCompanyLogoUrl,
  handleLogoFileChange,
  logoPlacement,
  setLogoPlacement,
  onContinue,
}: Step1CompanyGroundingProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Ground Your Brand &amp; Product Context</h2>
        <p className="text-xs text-slate-500 mt-1">
          Enter your company website. VoiceSpread crawls your value proposition via Jina Reader to eliminate manual typing.
        </p>
      </div>

      {/* Website URL Input with Instant Extract Button */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Company Website URL <span className="text-rose-500">*</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            required
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://voicespread.com or https://resend.com"
            className="flex-1 rounded-xl bg-slate-50 border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAutoExtractBrand}
            disabled={isExtractingBrand || !websiteUrl}
            className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {isExtractingBrand ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Crawling via Jina...</span>
              </>
            ) : (
              <>
                <span>✨ Auto-Extract Brand Grounding</span>
              </>
            )}
          </button>
        </div>
        <span className="text-[11px] text-slate-500 block">
          Extracts your positioning, target ICP, content pillars, and contrarian convictions in 4 seconds.
        </span>
      </div>

      {/* Extracted Brand Preview (if populated) */}
      {(companyName || tagline) && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Detected Entity</span>
            <div className="text-sm font-bold text-slate-900">{companyName}</div>
            <div className="text-xs text-slate-600">{tagline}</div>
          </div>
          <span className="text-xs font-mono text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md font-bold">
            ✓ Grounded
          </span>
        </div>
      )}

      {/* 1:1 Company Logo & Placement */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              1:1 Brand Logo &amp; Visual Placement
            </label>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Displayed on 1080x1350 vector carousels and slide PDFs in a balanced 1:1 badge.
            </p>
          </div>
          <div className="flex bg-white border border-slate-200 rounded-lg p-0.5 text-xs shadow-2xs">
            <button
              type="button"
              onClick={() => setLogoInputMode('upload')}
              className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer ${
                logoInputMode === 'upload' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setLogoInputMode('url')}
              className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer ${
                logoInputMode === 'url' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Image URL
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* 1:1 Live Preview Badge */}
          <div className="relative group w-16 h-16 rounded-2xl bg-white p-2 shadow-xs flex items-center justify-center flex-shrink-0 border border-slate-200">
            {companyLogoUrl ? (
              <img src={companyLogoUrl} alt="Logo Preview" className="w-full h-full object-contain" />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 text-center">
                <span className="text-lg">🏢</span>
                <span className="text-[8px] font-bold uppercase text-slate-500">1:1 Logo</span>
              </div>
            )}
            {companyLogoUrl && (
              <button
                type="button"
                onClick={() => setCompanyLogoUrl('')}
                className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs"
                title="Remove"
              >
                ×
              </button>
            )}
          </div>

          <div className="flex-1">
            {logoInputMode === 'upload' ? (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-3 cursor-pointer bg-white hover:bg-slate-50 transition text-center shadow-2xs">
                <span className="text-xs font-semibold text-slate-700">
                  {companyLogoUrl ? '✓ Replace uploaded logo' : 'Choose 1:1 Square Image (PNG, JPG, SVG, WebP)'}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">High-res 1:1 square recommended</span>
                <input type="file" accept="image/*" onChange={handleLogoFileChange} className="hidden" />
              </label>
            ) : (
              <input
                type="url"
                value={companyLogoUrl}
                onChange={(e) => setCompanyLogoUrl(e.target.value)}
                placeholder="https://example.com/logo.png"
                className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Placement Options */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Logo Placement on 1080x1350 Slides
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setLogoPlacement('TOP_LEFT')}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                logoPlacement === 'TOP_LEFT'
                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold text-slate-900">Top Left ↖️</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Beside header tagline.</div>
            </button>

            <button
              type="button"
              onClick={() => setLogoPlacement('TOP_RIGHT')}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                logoPlacement === 'TOP_RIGHT'
                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold text-slate-900">Top Right ↗️</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Beside slide counter.</div>
            </button>

            <button
              type="button"
              onClick={() => setLogoPlacement('BOTTOM_RIGHT')}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                logoPlacement === 'BOTTOM_RIGHT'
                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold text-slate-900">Bottom Right ↘️</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Beside swipe callout.</div>
            </button>

            <button
              type="button"
              onClick={() => setLogoPlacement('NONE')}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                logoPlacement === 'NONE'
                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-bold text-slate-900">No Logo 🚫</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Clean / Personal brand.</div>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onContinue}
          className="w-full py-3.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue to Voice &amp; Positioning DNA</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

