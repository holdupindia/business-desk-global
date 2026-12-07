'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  const pathname = usePathname();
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
      const currentScrollY = Math.max(0, window.scrollY);
      // Show if scrolling up or near top; hide when scrolling down past 60px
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

  return (
    <header
      className={`w-full bg-white border-b border-neutral-200 fixed top-0 left-0 right-0 z-40 shadow-2xs backdrop-blur-md bg-white/95 transition-transform duration-300 ease-in-out ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Main Masthead Bar */}
        <div className="h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo and Tagline */}
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="relative inline-flex items-center select-none group whitespace-nowrap font-black text-[26px] sm:text-[42px] tracking-tight leading-[1.15] py-1"
              style={{ fontFamily: 'var(--font-display-serif), Georgia, serif' }}
            >
              <span className="sr-only">{FULL_BRAND}</span>
              {/* Invisible sizer to prevent layout shift during typewriter animation */}
              <span className="invisible inline-flex items-center" aria-hidden="true">
                <span>{BRAND_PREFIX}</span>
                <span>{BRAND_SUFFIX}</span>
                <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ml-1 shrink-0" />
              </span>
              {/* Animated typewriter masthead */}
              <span className="absolute inset-0 inline-flex items-center" aria-hidden="true">
                <span className="text-black">
                  {BRAND_PREFIX.slice(0, Math.min(typedCount, BRAND_PREFIX.length))}
                </span>
                {typedCount > BRAND_PREFIX.length && (
                  <span className="text-[#800974] whitespace-pre">
                    {BRAND_SUFFIX.slice(0, typedCount - BRAND_PREFIX.length)}
                  </span>
                )}
                <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#800974] ml-1 shrink-0 animate-cursor-blink self-end mb-1.5 sm:mb-2" />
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
              className="hidden sm:inline-flex p-2 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition"
            >
              <Search size={20} strokeWidth={2.2} />
            </Link>

            <Link
              href="/subscribe"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#800974] hover:bg-[#590061] transition rounded-md shadow-sm"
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
      {mounted && createPortal(
        <div
          className={`fixed inset-0 z-[9999] flex justify-end transition-all duration-300 ${
            mobileDrawerOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
          }`}
          aria-hidden={!mobileDrawerOpen}
        >
          {/* Backdrop click area */}
          <div
            className={`fixed inset-0 bg-black/50 backdrop-blur-sm cursor-pointer transition-opacity duration-300 ease-out ${
              mobileDrawerOpen ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside
            className={`w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto relative z-[10000] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
              mobileDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <img
                  src="/b-icon.png"
                  alt="Business Desk Global"
                  className="h-8 w-8 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Categories */}
              <div className="px-4 pb-5 space-y-0.5">
                <Link
                  href="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`block px-3 py-2 text-[17px] font-bold rounded-xl transition ${
                    pathname === '/'
                      ? 'text-[#800974] bg-[#800974]/8'
                      : 'text-neutral-900 hover:text-[#800974] hover:bg-neutral-50'
                  }`}
                >
                  Home
                </Link>
                {categories.map((c) => {
                  const isActive = pathname.startsWith(`/category/${c.slug}`);
                  return (
                    <Link
                      key={c.id}
                      href={`/category/${c.slug}`}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`block px-3 py-2 text-[17px] font-bold rounded-xl transition ${
                        isActive
                          ? 'text-[#800974] bg-[#800974]/8'
                          : 'text-neutral-900 hover:text-[#800974] hover:bg-neutral-50'
                      }`}
                    >
                      {c.name}
                    </Link>
                  );
                })}
                <div className="pt-2 mt-2 border-t border-neutral-100">
                  <Link
                    href="/founders"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3 py-2 text-[17px] font-bold tracking-wide text-[#B08D57] hover:bg-neutral-50 rounded-xl transition"
                  >
                    THE FOUNDERS
                  </Link>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-5 border-t border-neutral-100 bg-neutral-50/70 space-y-2.5 pb-20 md:pb-5">
              <Link
                href="/subscribe"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center w-full py-2.5 px-4 text-xs font-bold text-white bg-[#800974] hover:bg-[#590061] rounded-lg shadow-sm transition"
              >
                Subscribe Now
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center w-full py-2.5 px-4 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-lg transition"
              >
                Newsroom
              </Link>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
