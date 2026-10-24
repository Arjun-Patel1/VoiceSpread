import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/25">
              G
            </div>
            <span className="font-bold text-lg text-white tracking-tight">Go-Online</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Dashboard
            </Link>
            <Link
              href="/onboarding"
              className="text-xs font-semibold px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition shadow-sm"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8 my-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <span>⚡ Autonomous Founder Voice-to-LinkedIn Engine</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Turn 30-Second Voice Notes Into{' '}
          <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Anti-Slop Thought Leadership
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Record a voice note on Telegram while walking to a meeting. Go-Online scrapes trending industry signals, ghostwrites 3 post archetypes, renders 1080x1350 Save-Magnet PDF carousels, and publishes on your 1-tap approval.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link
            href="/onboarding"
            className="px-6 py-3 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-600/25"
          >
            Start 360Brew Onboarding Audit →
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl text-sm font-bold text-slate-300 bg-slate-900 border border-slate-800 hover:bg-slate-850 transition"
          >
            Open Live Dashboard
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-12 text-left">
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-xl space-y-2">
            <span className="text-xl">🎙️</span>
            <h3 className="text-sm font-bold text-white">Voice-to-Content Pipeline</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Groq Whisper transcription with Jina Reader deep context enrichment.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-xl space-y-2">
            <span className="text-xl">📐</span>
            <h3 className="text-sm font-bold text-white">Deterministic 1080x1350 PDF</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Satori + pdf-lib visual engine with zero-overflow dynamic font steppers.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-xl space-y-2">
            <span className="text-xl">🧠</span>
            <h3 className="text-sm font-bold text-white">Self-Learning Loop</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Levenshtein edit-distance analysis continuously extracts style corrections to your BrandBrain.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>Go-Online Enterprise SaaS • Supabase PostgreSQL • Next.js 15 App Router</p>
      </footer>
    </div>
  );
}
