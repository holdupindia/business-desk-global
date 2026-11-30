'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Bookmark, Clock, Trash2, ArrowRight } from 'lucide-react';
import type { SavedArticleItem } from '@/components/BookmarkButton';

export default function SavedPage() {
  const [savedArticles, setSavedArticles] = useState<SavedArticleItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadSaved = () => {
      try {
        const stored = localStorage.getItem('bdg_saved_articles');
        if (stored) {
          setSavedArticles(JSON.parse(stored));
        } else {
          setSavedArticles([]);
        }
      } catch {
        setSavedArticles([]);
      } finally {
        setLoaded(true);
      }
    };

    loadSaved();
    window.addEventListener('storage', loadSaved);
    return () => window.removeEventListener('storage', loadSaved);
  }, []);

  const removeSaved = (slug: string) => {
    const updated = savedArticles.filter((item) => item.slug !== slug);
    setSavedArticles(updated);
    localStorage.setItem('bdg_saved_articles', JSON.stringify(updated));
  };

  const clearAll = () => {
    setSavedArticles([]);
    localStorage.removeItem('bdg_saved_articles');
  };

  if (!loaded) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-sm text-neutral-400">
        Loading saved stories...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-3">
            <span>Saved Stories</span>
            <Bookmark size={26} className="text-[#70007A]" />
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Articles and market reports saved locally on your device for offline reference.
          </p>
        </div>

        {savedArticles.length > 0 && (
          <button
            onClick={clearAll}
            type="button"
            className="text-xs font-semibold text-neutral-500 hover:text-red-700 transition"
          >
            Clear All
          </button>
        )}
      </div>

      {savedArticles.length === 0 ? (
        <div className="py-20 text-center text-neutral-500 bg-white border border-neutral-200 p-8 rounded-2xl">
          <Bookmark size={36} className="mx-auto text-neutral-300 mb-3" />
          <p className="text-base font-bold text-neutral-800">No saved articles found.</p>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
            You don&apos;t need an account! Simply tap the <strong>&ldquo;Save&rdquo;</strong> bookmark button on any story to keep it here on your device.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-[#70007A] text-white rounded-xl text-xs font-bold shadow-xs hover:bg-[#590061] transition"
          >
            <span>Browse Top Headlines</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {savedArticles.map((art) => (
            <div
              key={art.slug}
              className="bg-white border border-neutral-200/90 p-5 rounded-2xl shadow-2xs flex flex-col sm:flex-row gap-5 group items-start sm:items-center justify-between"
            >
              <div className="flex gap-4 sm:gap-5 flex-1 items-start">
                {art.featuredImage && (
                  <div className="relative w-28 sm:w-36 aspect-video shrink-0 bg-neutral-100 rounded-xl overflow-hidden">
                    <Image
                      src={art.featuredImage}
                      alt={art.title}
                      fill
                      className="object-cover group-hover:scale-104 transition duration-300"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#70007A] block">
                    {art.category}
                  </span>
                  <Link href={`/news/${art.slug}`}>
                    <h3 className="text-sm sm:text-base font-bold text-neutral-900 group-hover:text-[#70007A] transition leading-snug">
                      {art.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-neutral-500 line-clamp-1 hidden sm:block">
                    {art.summary}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-neutral-400 pt-1">
                    <Clock size={11} />
                    <span>
                      Saved{' '}
                      {new Intl.DateTimeFormat('en-US', {
                        month: 'short',
                        day: 'numeric',
                      }).format(new Date(art.savedAt || Date.now()))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <button
                  onClick={() => removeSaved(art.slug)}
                  type="button"
                  aria-label="Remove saved"
                  className="p-2 text-neutral-400 hover:text-red-700 hover:bg-neutral-100 rounded-lg transition"
                >
                  <Trash2 size={16} />
                </button>
                <Link
                  href={`/news/${art.slug}`}
                  className="shrink-0 text-xs font-bold text-[#70007A] hover:underline flex items-center gap-1"
                >
                  <span>Read</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
