'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AIExtendedAction() {
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [latestSlug, setLatestSlug] = useState<string | null>(null);
  const router = useRouter();

  const handleGenerateStory = async () => {
    setLoading(true);
    setSuccessMessage(null);
    setLatestSlug(null);

    try {
      const res = await fetch('/api/admin/ai-editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 1, publishDirectly: true }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to trigger AI Editorial Agent');
      }

      setSuccessMessage('New story researched & published live!');
      if (data.stories && data.stories[0]) {
        setLatestSlug(data.stories[0].slug);
      }
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Error executing AI Editorial workflow');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#1c0022] text-white p-4 sm:p-5 rounded-2xl shadow-sm border border-purple-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
      <div className="space-y-1 flex-1">
        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-200">
          AI Editorial Intelligence
        </h3>
        <p className="text-xs text-neutral-300 leading-relaxed">
          Autonomous research, verified photojournalism imagery, and market analysis published directly to the portal.
        </p>

        {successMessage && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-emerald-400 pt-1">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{successMessage}</span>
            {latestSlug && (
              <a
                href={`/news/${latestSlug}`}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white inline-flex items-center gap-0.5 ml-1"
              >
                <span>Read Story</span>
                <ArrowRight size={11} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="w-full sm:w-auto shrink-0 pt-1 sm:pt-0">
        <button
          onClick={handleGenerateStory}
          disabled={loading}
          type="button"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white hover:bg-neutral-100 text-[#70007A] text-xs font-extrabold rounded-xl transition shadow-xs disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin text-[#70007A]" />
              <span>Researching &amp; Publishing...</span>
            </>
          ) : (
            <span>Generate Daily AI Story</span>
          )}
        </button>
      </div>
    </div>
  );
}
