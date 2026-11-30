'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Search, Menu, X } from 'lucide-react';
import HeaderNav from './HeaderNav';

interface HeaderProps {
  categories: { id: string; name: string; slug: string }[];
  regions: { id: string; name: string; slug: string }[];
}

const BRAND_PREFIX = 'Business Desk';
const BRAND_SUFFIX = ' Global';
const FULL_BRAND = BRAND_PREFIX + BRAND_SUFFIX;

export default function Header({ categories, regions }: HeaderProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTypedCount(0);
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= FULL_BRAND.length) {
        clearInterval(interval);
      }
    }, 65);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // Show if scrolling up or near top; hide when scrolling down past 60px
      if (currentScrollY <= 60) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 5) {
        setVisible(false);
      } else if (currentScrollY < lastScrollY && lastScrollY - currentScrollY > 5) {
        setVisible(true);
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`w-full bg-white border-b border-neutral-200 sticky top-0 z-40 shadow-2xs backdrop-blur-md bg-white/95 transition-transform duration-300 ease-in-out ${
        visible ? 'translate-y-0' : 'translate-y-0 md:-translate-y-full'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Main Masthead Bar */}
        <div className="h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo and Tagline */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="relative inline-flex items-center select-none group whitespace-nowrap font-anton text-[23px] sm:text-[38px] tracking-[0.03em] uppercase leading-none"
            >
              <span className="sr-only">{FULL_BRAND}</span>
              {/* Invisible sizer to prevent layout shift during typewriter animation */}
              <span className="invisible inline-flex items-center" aria-hidden="true">
                <span>{BRAND_PREFIX}</span>
                <span>{BRAND_SUFFIX}</span>
                <svg
                  className="h-[25px] sm:h-[42px] w-[13px] sm:w-[20px] shrink-0 inline-block ml-0.5"
                  viewBox="4 2 15 32"
                  fill="currentColor"
                >
                  <polygon points="12,2 19,2 11,34 4,34" />
                </svg>
              </span>
              {/* Animated typewriter masthead */}
              <span className="absolute inset-0 inline-flex items-center" aria-hidden="true">
                <span className="text-black">
                  {BRAND_PREFIX.slice(0, Math.min(typedCount, BRAND_PREFIX.length))}
                </span>
                {typedCount > BRAND_PREFIX.length && (
                  <span className="text-[#70007A] whitespace-pre">
                    {BRAND_SUFFIX.slice(0, typedCount - BRAND_PREFIX.length)}
                  </span>
                )}
                <svg
                  className="h-[25px] sm:h-[42px] w-[13px] sm:w-[20px] shrink-0 text-[#70007A] inline-block ml-0.5 animate-cursor-blink"
                  viewBox="4 2 15 32"
                  fill="currentColor"
                >
                  <polygon points="12,2 19,2 11,34 4,34" />
                </svg>
              </span>
            </Link>

            {/* Subtitle / Tagline separator */}
            <div className="hidden lg:flex items-center pl-6 border-l border-neutral-300">
              <p className="text-xs text-neutral-600 font-medium leading-tight max-w-[160px]">
                Global Business News, Markets &amp; Insights
              </p>
            </div>
          </div>

          {/* Right Action Icons & Subscribe */}
          <div className="flex items-center space-x-0.5 sm:space-x-4 shrink-0">
            <Link
              href="/search"
              aria-label="Search"
              className="p-2 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition"
            >
              <Search size={20} strokeWidth={2.2} />
            </Link>

            <Link
              href="/subscribe"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#70007A] hover:bg-[#590061] transition rounded-md shadow-sm"
            >
              Subscribe
            </Link>

            {/* Mobile / Global Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              className="p-2 text-neutral-900 hover:bg-neutral-100 rounded-md transition"
              aria-label="Toggle menu"
            >
              {mobileDrawerOpen ? <X size={24} /> : <Menu size={24} strokeWidth={2.2} />}
            </button>
          </div>
        </div>
      </div>

      {/* Sleek Brand Purple Menu Bar */}
      <HeaderNav categories={categories} regions={regions} />

      {/* Mobile / Global Drawer Menu via React Portal directly into body */}
      {mounted && mobileDrawerOpen && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          {/* Backdrop click area */}
          <div
            className="flex-1 h-full cursor-pointer"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside className="w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto relative z-[10000]">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between p-5 border-b border-neutral-100 bg-[#70007A] text-white">
                <div className="flex flex-col leading-none">
                  <span className="font-anton text-lg tracking-tight uppercase leading-[0.9]">
                    Business Desk
                  </span>
                  <span className="font-anton text-sm tracking-tight text-purple-200 uppercase mt-0.5 leading-[0.9]">
                    Global
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Categories */}
              <div className="p-4 space-y-1">
                <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Sections &amp; Markets
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block px-3 py-2 text-sm font-semibold text-neutral-800 hover:text-[#70007A] hover:bg-neutral-50 rounded-lg transition"
                >
                  Home
                </Link>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3 py-2 text-sm font-semibold text-neutral-800 hover:text-[#70007A] hover:bg-neutral-50 rounded-lg transition"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-5 border-t border-neutral-100 bg-neutral-50/70 space-y-2.5 pb-20 md:pb-5">
              <Link
                href="/subscribe"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center w-full py-2.5 px-4 text-xs font-bold text-white bg-[#70007A] hover:bg-[#590061] rounded-lg shadow-sm transition"
              >
                Subscribe Now
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center w-full py-2.5 px-4 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-lg transition"
              >
                Newsroom CMS Desk
              </Link>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
