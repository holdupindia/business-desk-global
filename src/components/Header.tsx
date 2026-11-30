'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, Menu, X } from 'lucide-react';
import HeaderNav from './HeaderNav';

interface HeaderProps {
  categories: { id: string; name: string; slug: string }[];
  regions: { id: string; name: string; slug: string }[];
}

export default function Header({ categories, regions }: HeaderProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(true);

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
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Main Masthead Bar */}
        <div className="h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Logo and Tagline */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex flex-col justify-center leading-none select-none group">
              <span className="font-anton text-2xl sm:text-3.5xl tracking-tight text-neutral-950 uppercase leading-[0.9]">
                Business Desk
              </span>
              <div className="flex items-center leading-none mt-1 sm:mt-1.5">
                <span className="font-anton text-xl sm:text-2.5xl tracking-tight text-[#70007A] uppercase leading-[0.9]">
                  Global
                </span>
                <svg
                  className="h-5 sm:h-6 w-auto text-[#70007A] inline-block ml-0.5 -translate-y-px animate-cursor-blink"
                  viewBox="0 0 24 36"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <polygon points="10,2 22,2 14,34 2,34" />
                </svg>
              </div>
            </Link>

            {/* Subtitle / Tagline separator */}
            <div className="hidden lg:flex items-center pl-6 border-l border-neutral-300">
              <p className="text-xs text-neutral-600 font-medium leading-tight max-w-[160px]">
                Global Business News, Markets &amp; Insights
              </p>
            </div>
          </div>

          {/* Right Action Icons & Subscribe */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <Link
              href="/search"
              aria-label="Search"
              className="p-2 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition"
            >
              <Search size={20} strokeWidth={2.2} />
            </Link>

            <button
              type="button"
              aria-label="Notifications"
              className="hidden sm:flex p-2 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition relative"
            >
              <Bell size={20} strokeWidth={2.2} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#70007A] rounded-full ring-2 ring-white"></span>
            </button>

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

      {/* Mobile Drawer Menu */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-80 max-w-full bg-white h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <span className="font-bold text-lg text-neutral-900">Menu</span>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1 text-neutral-600 hover:text-black rounded"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="py-4 space-y-1">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block px-3 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 rounded-md"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200 space-y-3">
              <Link
                href="/admin"
                className="block text-center w-full py-2.5 px-4 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md"
              >
                Editorial CMS Desk
              </Link>
              <Link
                href="/subscribe"
                className="block text-center w-full py-2.5 px-4 text-xs font-bold text-white bg-[#70007A] hover:bg-[#590061] rounded-md shadow-sm"
              >
                Subscribe Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
