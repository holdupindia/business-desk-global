'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, TrendingUp, Search, Bookmark } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Markets', href: '/category/markets', icon: TrendingUp },
  { label: 'Search', href: '/search', icon: Search },
  { label: 'Saved', href: '/saved', icon: Bookmark },
];

const ITEM_WIDTH = 56; // w-14
const ITEM_GAP = 6; // gap-1.5
const STEP = ITEM_WIDTH + ITEM_GAP;
const MAX_OFFSET = (NAV_ITEMS.length - 1) * STEP;

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const [visible, setVisible] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [optimisticIndex, setOptimisticIndex] = useState<number | null>(null);

  useEffect(() => {
    setOptimisticIndex(null);
  }, [pathname]);

  const dragState = useRef<{
    active: boolean;
    startX: number;
    moved: boolean;
    lastNearest: number | null;
  }>({
    active: false,
    startX: 0,
    moved: false,
    lastNearest: null,
  });

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      if (currentScrollY <= 60) {
        setVisible(true);
        lastScrollY = currentScrollY;
      } else if (currentScrollY - lastScrollY > 5) {
        setVisible(false);
        lastScrollY = currentScrollY;
      } else if (lastScrollY - currentScrollY > 5) {
        setVisible(true);
        lastScrollY = currentScrollY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeIndex = NAV_ITEMS.findIndex((item) =>
    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      moved: false,
      lastNearest: activeIndex >= 0 ? activeIndex : 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;

    const delta = Math.abs(e.clientX - dragState.current.startX);
    if (!dragState.current.moved && delta > 12) {
      dragState.current.moved = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    if (dragState.current.moved && trackRef.current && pillRef.current) {
      const rect = trackRef.current.getBoundingClientRect();
      const rawX = e.clientX - rect.left - ITEM_WIDTH / 2;
      const clampedX = Math.max(0, Math.min(MAX_OFFSET, rawX));
      const nearestIdx = Math.round(clampedX / STEP);

      // Continuously follow finger for fluid motion during drag
      pillRef.current.style.transform = `translate3d(${clampedX}px, 0, 0) scale(1.12)`;

      if (nearestIdx !== dragState.current.lastNearest) {
        dragState.current.lastNearest = nearestIdx;
        setHoveredIndex(nearestIdx);
      }
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    dragState.current.active = false;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const targetIdx = dragState.current.lastNearest;
    if (dragState.current.moved && targetIdx !== null) {
      setOptimisticIndex(targetIdx);
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${targetIdx * STEP}px, 0, 0) scale(1)`;
      }
      const target = NAV_ITEMS[targetIdx];
      if (target && target.href !== pathname) {
        router.push(target.href);
      }
    } else if (pillRef.current) {
      const snapIdx = optimisticIndex ?? (activeIndex >= 0 ? activeIndex : 0);
      pillRef.current.style.transform = `translate3d(${snapIdx * STEP}px, 0, 0) scale(1)`;
    }

    dragState.current.moved = false;
    setIsDragging(false);
    setHoveredIndex(null);
  };

  const displayIndex =
    isDragging && hoveredIndex !== null
      ? hoveredIndex
      : optimisticIndex !== null
        ? optimisticIndex
        : activeIndex;
  const restX = Math.max(0, displayIndex) * STEP;

  return (
    <nav
      aria-label="Bottom navigation"
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0 pointer-events-none'
      }`}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative overflow-hidden touch-none select-none p-1.5 rounded-full bg-neutral-900/35 backdrop-blur-3xl backdrop-saturate-200 border border-white/35 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.45),inset_0_1.5px_1.5px_rgba(255,255,255,0.5),inset_0_-1.5px_2px_rgba(255,255,255,0.12)] cursor-grab active:cursor-grabbing"
      >
        {/* Top specular glass sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/20 to-transparent"
        />
        <div ref={trackRef} className="relative flex items-center gap-1.5">
          {/* Fluid sliding & draggable convex glass lens pill with subtle brand purple tint */}
          <span
            ref={pillRef}
            aria-hidden="true"
            className={`absolute top-0 left-0 h-11 w-14 rounded-full will-change-transform bg-gradient-to-b from-[#a832b5]/55 via-[#800974]/40 to-[#4a0052]/35 backdrop-blur-xl backdrop-brightness-110 backdrop-contrast-110 border border-[#e3a3eb]/45 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.65),inset_0_-2px_4px_rgba(112,0,122,0.35),0_4px_16px_rgba(112,0,122,0.35)] pointer-events-none ${
              isDragging
                ? 'brightness-110 transition-none'
                : 'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]'
            } ${displayIndex === -1 && !isDragging ? 'opacity-0 scale-90' : 'opacity-100'}`}
            style={{
              transform: `translate3d(${restX}px, 0, 0) scale(1)`,
            }}
          />

          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === displayIndex;

            return (
              <Link
                key={item.label}
                href={item.href}
                prefetch={true}
                aria-label={item.label}
                title={item.label}
                draggable={false}
                onClick={(e) => {
                  if (dragState.current.moved) {
                    e.preventDefault();
                    return;
                  }
                  setOptimisticIndex(idx);
                }}
                className={`relative z-10 touch-none flex items-center justify-center w-14 h-11 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-white/65 hover:text-white active:scale-95'
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.4 : 1.8}
                  className="transition-transform duration-200 ease-out"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
