'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Mic, Mail } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home', href: '/founders', icon: Home },
  { label: 'THE FOUNDERS CLUB', href: '/founders/archive', icon: Users },
  { label: 'Founder Conversations', href: '/founders/conversations', icon: Mic },
  { label: 'The Invitation', href: '/founders/invitation', icon: Mail },
];

const ITEM_WIDTH = 56; // w-14
const ITEM_GAP = 6; // gap-1.5
const STEP = ITEM_WIDTH + ITEM_GAP;

export default function FoundersMobileBottomNav() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);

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

  const activeIndex = NAV_ITEMS.findIndex((item) => item.href === pathname);
  const restX = Math.max(0, activeIndex) * STEP;

  return (
    <nav
      aria-label="Bottom navigation"
      className={`md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ease-out ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-24 opacity-0 pointer-events-none'
      }`}
    >
      <div className="relative overflow-hidden select-none p-1.5 rounded-full bg-[#0D0D0D]/80 backdrop-blur-3xl backdrop-saturate-200 border border-[#F5F4F0]/25 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.45),inset_0_1.5px_1.5px_rgba(255,255,255,0.25),inset_0_-1.5px_2px_rgba(255,255,255,0.08)]">
        {/* Top specular glass sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/15 to-transparent"
        />
        <div className="relative flex items-center gap-1.5">
          {/* Fluid sliding pill */}
          <span
            aria-hidden="true"
            className={`absolute top-0 left-0 h-11 w-14 rounded-full will-change-transform bg-[#B08D57]/35 backdrop-blur-xl border border-[#B08D57]/60 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.35),0_4px_16px_rgba(176,141,87,0.3)] pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              activeIndex === -1 ? 'opacity-0 scale-90' : 'opacity-100'
            }`}
            style={{
              transform: `translate3d(${restX}px, 0, 0) scale(1)`,
            }}
          />

          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className={`relative z-10 flex items-center justify-center w-14 h-11 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'text-[#F5F4F0]'
                    : 'text-[#F5F4F0]/65 hover:text-[#F5F4F0] active:scale-95'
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
