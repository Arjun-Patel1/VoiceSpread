import React from 'react';
import Link from 'next/link';

interface Step4TelegramPairingProps {
  qrCodeSvg: string;
  pairingCode: string;
  pairingLink: string;
  codeCopied: boolean;
  copyPairingCode: () => void;
  telegramConnected: boolean;
  linkedinConnected: boolean;
}

export function Step4TelegramPairing({
  qrCodeSvg,
  pairingCode,
  pairingLink,
  codeCopied,
  copyPairingCode,
  telegramConnected,
  linkedinConnected,
}: Step4TelegramPairingProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 text-center animate-fadeIn">
      <div className="w-14 h-14 bg-blue-50 border border-blue-200 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-xs">
        ✈️
      </div>

      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pair Your Omnichannel Edge Client</h2>
        <p className="mt-1.5 text-xs text-slate-500 max-w-md mx-auto">
          Scan the QR code with your mobile camera or click the link to connect the VoiceSpread Telegram Bot for spoken rants and 1-tap review cards.
        </p>
      </div>

      {/* Telegram QR Code & Deep Link Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 max-w-md mx-auto space-y-4">
        {/* Dynamic SVG QR Code */}
        {qrCodeSvg ? (
          <div
            className="w-48 h-48 mx-auto bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
          />
        ) : (
          <div className="w-48 h-48 mx-auto bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-xs text-slate-500 font-mono shadow-2xs">
            Loading QR Code...
          </div>
        )}

        {/* Pairing Code Chip */}
        <div className="bg-white border border-slate-200 p-3 rounded-xl flex items-center justify-between shadow-2xs">
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Pairing Code</span>
            <code className="text-xs font-mono text-blue-700 font-bold">{pairingCode || 'PAIR_CODE'}</code>
          </div>
          <button
            type="button"
            onClick={copyPairingCode}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
          >
            {codeCopied ? '✓ Copied' : 'Copy'}
          </button>
        </div>

        {/* Big 1-Tap Mobile Link */}
        <a
          href={pairingLink || '#'}
          target="_blank"
          rel="noreferrer"
          className="w-full py-3.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>✈️ Open in Telegram App (1-Tap)</span>
        </a>

        {/* Live Connection Status Badge */}
        <div className="pt-2">
          {telegramConnected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              ✓ Telegram Paired Successfully!
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono text-slate-600 bg-white border border-slate-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Waiting for mobile camera scan...
            </span>
          )}
        </div>
      </div>

      {/* Deferred LinkedIn OAuth Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-md mx-auto text-left space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <span className="text-blue-600">🔗</span> LinkedIn Publishing OAuth
          </span>
          {linkedinConnected ? (
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Connected</span>
          ) : (
            <span className="text-[10px] text-slate-500 font-semibold">Optional Now</span>
          )}
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed">
          Connect your LinkedIn account now or defer until your first post approval in the dashboard.
        </p>

        <div className="flex gap-2 pt-1">
          <a
            href="/api/auth/linkedin"
            className="flex-1 py-2 rounded-lg text-xs font-bold text-center text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition"
          >
            Connect LinkedIn
          </a>
          <Link
            href="/dashboard"
            className="flex-1 py-2 rounded-lg text-xs font-bold text-center text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm"
          >
            Enter Dashboard →
          </Link>
        </div>
      </div>
    </div>
  );
}

