'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const CLUB_FOUNDERS = [
  {
    id: 'REC-001',
    slug: 'kumaresh-singha',
    name: 'Kumaresh Singha',
    company: 'Founder, Hold Up',
    image: '/images/founders/kumaresh-singha.jpg',
    imgPosition: 'object-center scale-90 translate-x-5',
    summary:
      'Building an independent editorial archive for entrepreneurial journeys.',
  },
  {
    id: 'REC-002',
    slug: 'kumaresh-singha',
    name: 'Arjun Mehta',
    company: 'Co-Founder, Atelier North',
    image: '/images/founders/arjun-mehta.jpg',
    imgPosition: 'object-[75%_20%]',
    summary:
      'Scaling a design-led manufacturing studio from a two-person workshop.',
  },
  {
    id: 'REC-003',
    slug: 'kumaresh-singha',
    name: 'Rhea Sen',
    company: 'Founder, Kora Labs',
    image: '/images/founders/rhea-sen.jpg',
    imgPosition: 'object-[75%_20%]',
    summary:
      'Navigating early product pivots, capital discipline, and quiet leadership.',
  },
];

export default function FromTheClubCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pauseCarousel = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (scrollRef.current) {
      posRef.current = scrollRef.current.scrollLeft;
    }
    setPaused(true);
  };

  const scheduleResume = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      if (scrollRef.current) {
        posRef.current = scrollRef.current.scrollLeft;
      }
      setPaused(false);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || paused) return;

    posRef.current = el.scrollLeft;
    let rafId: number;

    const step = () => {
      if (window.innerWidth < 768) {
        const firstCard = el.children[0] as HTMLElement | undefined;
        const firstDup = el.children[CLUB_FOUNDERS.length] as HTMLElement | undefined;
        if (firstCard && firstDup) {
          const loopWidth = firstDup.offsetLeft - firstCard.offsetLeft;
          if (loopWidth > 0) {
            posRef.current += 0.65;
            if (posRef.current >= loopWidth) {
              posRef.current -= loopWidth;
            }
            el.scrollLeft = posRef.current;
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  return (
    <div
      ref={scrollRef}
      onTouchStart={pauseCarousel}
      onTouchEnd={scheduleResume}
      onPointerDown={pauseCarousel}
      onPointerUp={scheduleResume}
      onMouseEnter={pauseCarousel}
      onMouseLeave={scheduleResume}
      className="flex overflow-x-auto scroll-pl-4 gap-5 -mx-4 px-4 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-10 md:overflow-visible"
    >
      {[...CLUB_FOUNDERS, ...CLUB_FOUNDERS].map((item, idx) => (
        <Link
          key={`${item.id}-${idx}`}
          href={`/founders/archive/${item.slug}`}
          className={`group block w-[78vw] sm:w-[58vw] md:w-auto shrink-0 bg-[#141414] md:bg-transparent border border-[#F5F4F0]/10 md:border-0 md:border-t md:border-[#F5F4F0]/15 p-4 md:p-0 md:pt-5 space-y-4 ${
            idx >= CLUB_FOUNDERS.length ? 'md:hidden' : ''
          }`}
        >
          <div className="aspect-[4/5] w-full bg-[#0D0D0D] overflow-hidden border border-[#B08D57]/70 group-hover:border-[#B08D57] transition-colors">
            <img
              src={item.image}
              alt={item.name}
              className={`h-full w-full object-cover ${item.imgPosition} grayscale contrast-125 transition-transform duration-500 group-hover:scale-[1.02]`}
            />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-[family-name:var(--font-display-serif)] text-xl text-[#F5F4F0] group-hover:text-[#B08D57] transition-colors">
              {item.name}
            </h3>
            <p className="text-xs uppercase tracking-[0.14em] text-[#6E6E6E]">
              {item.company}
            </p>
            <p className="text-sm text-[#F5F4F0]/75 leading-relaxed pt-1">
              {item.summary}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
