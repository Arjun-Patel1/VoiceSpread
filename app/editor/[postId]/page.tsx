'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';

export default function PostEditorPage({ params }: { params: Promise<{ postId: string }> }) {
  const resolvedParams = use(params);
  const postId = resolvedParams.postId;
  const router = useRouter();

  const [postText, setPostText] = useState(
    'Most founders build features instead of distribution.\n\nHere are 3 counter-intuitive lessons learned from shipping to 10k users:\n\n1. Talk to 5 customers daily before writing code.\n2. Do things that don\'t scale.\n3. Validate willingness to pay on day 1.'
  );
  const [firstComment, setFirstComment] = useState('📌 Free architecture guide: https://go-online.io/checklist');
  const [isSaving, setIsSaving] = useState(false);
  const [learningFeedback, setLearningFeedback] = useState<{
    similarity: number;
    rule?: string;
  } | null>(null);

  async function handleSave() {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/editor/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editedText: postText,
          firstCommentText: firstComment,
        }),
      });

      const data = await res.json();
      if (data.learning) {
        setLearningFeedback(data.learning);
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Post Inline Editor</h1>
            <p className="text-xs text-slate-400 mt-1">
              Edits made here are analyzed by the Levenshtein Learning Loop to extract personal tone rules.
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-900 transition"
          >
            ← Back to Dashboard
          </button>
        </div>

        {learningFeedback?.rule && (
          <div className="bg-blue-950/40 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
            <span className="text-lg">🧠</span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                New Writing Rule Learned &amp; Added to BrandBrain
              </span>
              <p className="text-sm text-slate-200 mt-0.5">&ldquo;{learningFeedback.rule}&rdquo;</p>
              <p className="text-xs text-slate-400 mt-1">
                Edit similarity ratio: {(learningFeedback.similarity * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                LinkedIn Post Body Text
              </label>
              <textarea
                rows={10}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 p-4 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-sans leading-relaxed"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Delayed First Comment (Lead Magnet)
                </label>
                <input
                  type="text"
                  value={firstComment}
                  onChange={(e) => setFirstComment(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition disabled:opacity-50"
                >
                  {isSaving ? 'Saving & Learning...' : 'Save & Update Telegram Approval'}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">Visual Card Preview</h2>
              <div className="aspect-[4/5] bg-slate-950 border border-slate-800 rounded-lg flex flex-col justify-between p-4 text-xs">
                <div className="flex justify-between items-center text-[10px] text-blue-400 font-bold uppercase">
                  <span>FOUNDER LESSON</span>
                  <span className="text-slate-500">1 / 5</span>
                </div>
                <div className="my-auto space-y-2">
                  <h3 className="text-sm font-bold text-white leading-snug">
                    Feature Bloat Kills Seed Startups
                  </h3>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Building in a vacuum before validating distribution burns valuable runway.
                  </p>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-900 pt-2">
                  <span className="text-slate-300 font-semibold">Founder Voice</span>
                  <span>Swipe →</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 text-center">
                Merged 5-slide PDF will be published to LinkedIn Documents API.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
