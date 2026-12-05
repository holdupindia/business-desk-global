'use client';

import { useState } from 'react';
import { Share2, Link2, Check } from 'lucide-react';

export default function ShareButtons({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);

  const getUrl = () =>
    typeof window !== 'undefined' ? `${window.location.origin}/news/${slug}` : '';

  const handleNativeShare = async () => {
    const url = getUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or share failed; fall through to copy
      }
    }
    handleCopy();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleNativeShare}
        title="Share article"
        aria-label="Share article"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 hover:text-[#800974] hover:bg-neutral-100 transition cursor-pointer"
      >
        <Share2 size={14} />
        <span className="hidden sm:inline">Share</span>
      </button>
      <button
        type="button"
        onClick={handleCopy}
        title="Copy link"
        aria-label="Copy link"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 hover:text-[#800974] hover:bg-neutral-100 transition cursor-pointer"
      >
        {copied ? <Check size={14} className="text-emerald-600" /> : <Link2 size={14} />}
        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}
