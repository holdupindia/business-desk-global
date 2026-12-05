'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle2, ArrowRight, Search, Flame, Sparkles } from 'lucide-react';

interface TrendingTopic {
  topic: string;
  categorySlug: string;
  trendScore: number;
  trendLevel: 'Hot' | 'Rising' | 'Steady';
  reason: string;
}

export default function AIExtendedAction() {
  const [researching, setResearching] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [topics, setTopics] = useState<TrendingTopic[]>([]);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [latestSlug, setLatestSlug] = useState<string | null>(null);
  const router = useRouter();

  const handleResearchTopics = async () => {
    setResearching(true);
    setSuccessMessage(null);
    setLatestSlug(null);
    setTopics([]);
    setSelected({});

    try {
      const res = await fetch('/api/admin/ai-editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'research', count: 6 }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json()
        : { error: `Server returned ${res.status} (${res.statusText || 'non-JSON response'})` };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to research trending topics');
      }

      setTopics(data.topics || []);
    } catch (err: any) {
      alert(err.message || 'Error researching trending topics');
    } finally {
      setResearching(false);
    }
  };

  const toggleTopic = (idx: number) => {
    setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const selectedTopics = topics.filter((_, idx) => selected[idx]);

  const handleGenerateSelected = async () => {
    if (selectedTopics.length === 0) return;
    setGenerating(true);
    setSuccessMessage(null);
    setLatestSlug(null);

    try {
      const res = await fetch('/api/admin/ai-editorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedTopics: selectedTopics.map((t) => ({
            topic: t.topic,
            categorySlug: t.categorySlug,
          })),
          publishDirectly: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json()
        : { error: `Server returned ${res.status} (${res.statusText || 'non-JSON response'})` };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate selected stories');
      }

      setSuccessMessage(`${data.stories?.length || selectedTopics.length} story(ies) researched & published live!`);
      if (data.stories && data.stories[0]) {
        setLatestSlug(data.stories[0].slug);
      }
      setTopics([]);
      setSelected({});
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Error generating selected stories');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="bg-[#1c0022] text-white p-4 sm:p-5 rounded-2xl shadow-sm border border-purple-900/60 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 flex-1">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-200">
            AI Editorial Intelligence
          </h3>
          <p className="text-xs text-neutral-300 leading-relaxed">
            Step 1: Research live trending topics with Trend Score. Step 2: Select topics to generate & publish.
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
            onClick={handleResearchTopics}
            disabled={researching || generating}
            type="button"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white hover:bg-neutral-100 text-[#800974] text-xs font-extrabold rounded-xl transition shadow-xs disabled:opacity-60 cursor-pointer"
          >
            {researching ? (
              <>
                <Loader2 size={14} className="animate-spin text-[#800974]" />
                <span>Researching Trends...</span>
              </>
            ) : (
              <>
                <Search size={14} />
                <span>Research Trending Topics</span>
              </>
            )}
          </button>
        </div>
      </div>

      {topics.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-purple-800/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-200">
              Select topics to generate ({selectedTopics.length} selected)
            </span>
            <button
              onClick={handleGenerateSelected}
              disabled={generating || selectedTopics.length === 0}
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#800974] hover:bg-[#9c0b8e] text-white text-xs font-bold rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>Generate Selected ({selectedTopics.length})</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {topics.map((item, idx) => {
              const isChecked = !!selected[idx];
              const badgeColor =
                item.trendScore >= 85
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : item.trendScore >= 65
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

              return (
                <label
                  key={idx}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    isChecked
                      ? 'bg-purple-900/50 border-purple-400'
                      : 'bg-black/25 border-purple-900/50 hover:border-purple-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleTopic(idx)}
                    className="mt-1 accent-[#800974] shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeColor}`}
                      >
                        <Flame size={10} />
                        {item.trendScore}/100 • {item.trendLevel}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300">
                        {item.categorySlug}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white leading-snug">{item.topic}</p>
                    <p className="text-[11px] text-neutral-300 leading-snug">{item.reason}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
