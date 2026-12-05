'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroStory {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  featuredImage?: string | null;
  category: {
    name: string;
  };
}

export default function HeroCarousel({ stories }: { stories: HeroStory[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (stories.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % stories.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [stories.length]);

  if (!stories || stories.length === 0) return null;

  const activeStory = stories[currentIndex] || stories[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + stories.length) % stories.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % stories.length);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-neutral-900 shadow-lg group min-h-[380px] sm:min-h-[460px] flex items-end">
      {activeStory.featuredImage && (
        <Image
          key={activeStory.id}
          src={activeStory.featuredImage}
          alt={activeStory.title}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover object-center group-hover:scale-105 transition duration-700 ease-out opacity-85"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />

      {stories.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous featured story"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs transition opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next featured story"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs transition opacity-0 group-hover:opacity-100"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      <div className="relative z-10 p-6 sm:p-10 w-full max-w-4xl space-y-3 sm:space-y-4">
        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full bg-[#800974] text-white text-[11px] font-bold tracking-wider uppercase shadow-sm">
            {activeStory.category.name}
          </span>
          <span className="text-neutral-300 text-xs font-medium">Featured</span>
        </div>

        <Link href={`/news/${activeStory.slug}`} className="block">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.15] tracking-tight group-hover:text-neutral-100 transition">
            {activeStory.title}
          </h1>
        </Link>

        {activeStory.subtitle && (
          <p className="text-xs sm:text-base text-neutral-300 line-clamp-2 leading-relaxed max-w-2xl">
            {activeStory.subtitle}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <Link
            href={`/news/${activeStory.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-[#800974] hover:bg-[#590061] text-white text-xs sm:text-sm font-bold rounded-lg transition"
          >
            <span>Read Full Story</span>
            <ArrowRight size={16} />
          </Link>

          {stories.length > 1 && (
            <div className="flex items-center space-x-1.5">
              {stories.map((story, idx) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`rounded-full transition-all ${
                    idx === currentIndex
                      ? 'w-2.5 h-2.5 bg-[#800974]'
                      : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
