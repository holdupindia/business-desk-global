'use client';

import { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';

export interface SavedArticleItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  featuredImage?: string | null;
  savedAt: number;
}

export default function BookmarkButton({ article }: { article: SavedArticleItem }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('bdg_saved_articles');
      if (stored) {
        const list: SavedArticleItem[] = JSON.parse(stored);
        setIsSaved(list.some((item) => item.slug === article.slug));
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [article.slug]);

  const toggleBookmark = () => {
    try {
      const stored = localStorage.getItem('bdg_saved_articles');
      let list: SavedArticleItem[] = stored ? JSON.parse(stored) : [];

      if (isSaved) {
        list = list.filter((item) => item.slug !== article.slug);
        setIsSaved(false);
      } else {
        list.unshift({ ...article, savedAt: Date.now() });
        setIsSaved(true);
      }

      localStorage.setItem('bdg_saved_articles', JSON.stringify(list));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <button
      onClick={toggleBookmark}
      type="button"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
        isSaved
          ? 'bg-[#70007A] text-white shadow-xs'
          : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
      }`}
      aria-label={isSaved ? 'Remove from saved' : 'Save article'}
    >
      <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
      <span>{isSaved ? 'Saved' : 'Save'}</span>
    </button>
  );
}
