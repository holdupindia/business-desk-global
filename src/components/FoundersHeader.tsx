'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { label: 'Home', href: '/founders' },
  { label: 'The Founders Club', href: '/founders/archive' },
  { label: 'Founder Conversations', href: '/founders/conversations' },
  { label: 'About', href: '/founders/about' },
  { label: 'The Invitation', href: '/founders/invitation' },
  { label: 'Contact', href: '/founders/contact' },
];

const FULL_LOGO_TEXT = 'THE FOUNDERS';

export default function FoundersHeader() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [typedCount, setTypedCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    if (typedCount >= FULL_LOGO_TEXT.length) return;
    const timer = setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, 65);
    return () => clearTimeout(timer);
  }, [typedCount]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      if (currentScrollY <= 60) {
        setVisible(true);
        lastScrollY = currentScrollY;
      } else if (currentScrollY - lastScrollY > 5) {
        setVisible(false);
        setOpen(false);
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
    <>
      <header
        className={`sticky top-0 z-40 border-b border-[#B08D57]/35 bg-[#0D0D0D] text-[#F5F4F0] transition-transform duration-300 ease-out ${
          visible || open ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between gap-4">
        <div>
          <Link href="/founders" className="group inline-block" onClick={() => setOpen(false)}>
            <span className="block font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl leading-none tracking-tight text-[#F5F4F0] min-h-[1em]">
              {FULL_LOGO_TEXT.slice(0, Math.min(typedCount, 4))}
              {typedCount > 4 && (
                <span className="text-[#B08D57]">
                  {FULL_LOGO_TEXT.slice(4, typedCount)}
                </span>
              )}
              {typedCount < FULL_LOGO_TEXT.length && (
                <span className="inline-block w-[2px] h-[0.85em] bg-[#B08D57] ml-0.5 align-middle animate-pulse" />
              )}
            </span>
            <span
              className={`mt-1.5 block font-[family-name:var(--font-serif)] text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#F5F4F0] leading-none transition-opacity duration-700 ${
                typedCount >= FULL_LOGO_TEXT.length ? 'opacity-100' : 'opacity-0'
              }`}
            >
              Presented by Hold Up
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav aria-label="THE FOUNDERS primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-x-6 text-xs uppercase tracking-[0.14em] text-[#F5F4F0]/80">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`py-1 transition-colors ${
                      isActive ? 'text-[#B08D57]' : 'hover:text-[#B08D57]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex flex-col justify-center items-end gap-1.5 p-2 text-[#F5F4F0] focus:outline-none"
        >
          <span
            className={`block h-px bg-[#F5F4F0] transition-all duration-200 ${
              open ? 'w-6 rotate-45 translate-y-[3.5px]' : 'w-6'
            }`}
          />
          <span
            className={`block h-px bg-[#B08D57] transition-all duration-200 ${
              open ? 'opacity-0 w-0' : 'w-4'
            }`}
          />
          <span
            className={`block h-px bg-[#F5F4F0] transition-all duration-200 ${
              open ? 'w-6 -rotate-45 -translate-y-[3.5px]' : 'w-6'
            }`}
          />
        </button>
      </div>

      </header>

      {/* Mobile Full-Screen Editorial Overlay */}
      <div
        aria-hidden={!open}
        className={`md:hidden fixed inset-0 top-[64px] z-50 bg-[#0D0D0D] min-h-[calc(100vh-64px)] px-6 py-8 flex flex-col justify-between transition-all duration-300 ease-out ${
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-3 pointer-events-none'
        }`}
      >
        <nav aria-label="THE FOUNDERS mobile navigation">
          <ul className="divide-y divide-[#F5F4F0]/10 border-t border-b border-[#F5F4F0]/10">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between py-4 group"
                  >
                    <span
                      className={`font-[family-name:var(--font-display-serif)] text-2xl tracking-tight transition-colors ${
                        isActive
                          ? 'text-[#B08D57]'
                          : 'text-[#F5F4F0] group-hover:text-[#B08D57]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#B08D57]/80">
                      0{idx + 1}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="pt-6 border-t border-[#F5F4F0]/10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#6E6E6E]">
          <span>Every Founder Matters</span>
          <span className="text-[#B08D57]">Presented by Hold Up</span>
        </div>
      </div>
    </>
  );
}
