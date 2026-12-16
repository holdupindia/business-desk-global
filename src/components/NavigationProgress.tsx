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
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[100] h-1 bg-neutral-200/60 overflow-hidden pointer-events-none"
    >
      <div className="h-full w-1/2 bg-gradient-to-r from-[#800974] via-[#a825b4] to-[#800974] animate-pulse rounded-r-full" />
    </div>
  );
}
