'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Stop indicator when route finishes changing
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  // Start indicator immediately on internal link clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        target.target === '_blank'
      ) {
        return;
      }

      const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      if (href !== currentUrl) {
        setNavigating(true);
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [pathname, searchParams]);

  if (!navigating) return null;

  return (
    <>
      <style>{`
        @keyframes bdgProgressSlide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
      {/* Moving top progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[110] h-1 bg-neutral-200/70 overflow-hidden pointer-events-none"
      >
        <div
          className="h-full w-1/3 bg-gradient-to-r from-[#800974] via-[#a825b4] to-[#800974] rounded-full"
          style={{ animation: 'bdgProgressSlide 1.1s ease-in-out infinite' }}
        />
      </div>

      {/* Universal centered white loading screen with B + blinking purple dot */}
      <div
        role="status"
        aria-label="Loading"
        className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-xs flex items-center justify-center pointer-events-none"
      >
        <div className="flex items-baseline gap-1.5 select-none">
          <span className="font-serif font-bold text-5xl sm:text-6xl tracking-tight text-neutral-950 uppercase leading-none">
            B
          </span>
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#a825b4] animate-cursor-blink" />
        </div>
      </div>
    </>
  );
}
