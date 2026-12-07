'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileText,
  Layers,
  Users,
  PenTool,
  ExternalLink,
  Menu,
  X,
  Newspaper,
  ChevronRight,
  LogOut,
  User,
} from 'lucide-react';
import { Role } from '@prisma/client';

interface SessionUser {
  userId: string;
  name: string;
  email: string;
  role: Role;
}

const BRAND_PREFIX = 'Business Desk';
const BRAND_SUFFIX = ' Global';
const FULL_BRAND = BRAND_PREFIX + BRAND_SUFFIX;

export default function AdminShell({
  session,
  children,
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTypedCount(i);
      if (i >= FULL_BRAND.length) {
        clearInterval(interval);
      }
    }, 65);
    return () => clearInterval(interval);
  }, []);
  const pathname = usePathname();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  const navLinks = [
    {
      title: 'Dashboard & Metrics',
      href: '/admin',
      icon: Newspaper,
      exact: true,
    },
    {
      title: 'Stories & Publish Queue',
      href: '/admin/articles',
      icon: FileText,
      exact: false,
    },
    {
      title: 'Write New Story',
      href: '/admin/articles/create',
      icon: PenTool,
      exact: true,
      highlight: true,
    },
    {
      title: 'Desks & Assignments',
      href: '/admin/desks',
      icon: Layers,
      exact: true,
    },
    {
      title: 'The Founders',
      href: '/admin/founders',
      icon: Users,
      exact: false,
    },
  ];

  if (['SUPER_ADMIN', 'TEAM'].includes(session.role)) {
    navLinks.push({
      title: 'Journalists & Roles',
      href: '/admin/users',
      icon: Users,
      exact: true,
    });
    navLinks.push({
      title: 'Portal Settings',
      href: '/admin/settings',
      icon: Newspaper,
      exact: true,
    });
  }

  return (
    <div className="min-h-screen bg-[#f7f7f6] text-[#1c1917] flex flex-col antialiased">
      {/* Editorial Top Masthead Bar */}
      <header className="bg-white border-b border-[#e5e5e3] sticky top-0 z-40 shadow-xs">
        {/* Top utility row */}
        <div className="border-b border-neutral-800 bg-neutral-950 text-xs text-neutral-300">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-bold text-white tracking-wide uppercase text-[10px] bg-[#800974] px-2 py-0.5 rounded-xs">
                Newsroom CMS
              </span>
              <span className="hidden sm:inline text-neutral-700">|</span>
              <span className="hidden sm:inline text-neutral-400 text-[11px]">
                Business Desk Global — Digital Publishing &amp; Editorial Management System
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/"
                target="_blank"
                className="text-white/90 hover:text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <span>View Public Site</span>
                <ExternalLink size={12} />
              </Link>
            </div>
          </div>
        </div>

        {/* Main single-line unified navigation bar */}
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-4">
          {/* Left: Brand Identity */}
          <div className="flex items-center space-x-6 shrink-0">
            {/* Hamburger toggle */}
            <button
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              className="p-2 text-neutral-700 hover:text-black rounded-sm border border-neutral-200"
              aria-label="Open Menu"
            >
              {mobileDrawerOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Editorial Brand Title */}
            <Link
              href="/admin"
              className="relative inline-flex items-center select-none group whitespace-nowrap font-black text-xl sm:text-2xl tracking-tight leading-[1.15] py-1"
              style={{ fontFamily: 'var(--font-display-serif), Georgia, serif' }}
            >
              <span className="sr-only">{FULL_BRAND}</span>
              <span className="invisible inline-flex items-center" aria-hidden="true">
                <span>{BRAND_PREFIX}</span>
                <span>{BRAND_SUFFIX}</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full ml-1 shrink-0" />
              </span>
              <span className="absolute inset-0 inline-flex items-center" aria-hidden="true">
                <span className="text-black">
                  {BRAND_PREFIX.slice(0, Math.min(typedCount, BRAND_PREFIX.length))}
                </span>
                {typedCount > BRAND_PREFIX.length && (
                  <span className="text-[#800974] whitespace-pre">
                    {BRAND_SUFFIX.slice(0, typedCount - BRAND_PREFIX.length)}
                  </span>
                )}
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#800974] ml-1 shrink-0 animate-cursor-blink self-end mb-1 sm:mb-1.5" />
              </span>
            </Link>
          </div>

          {/* Center: Navigation Links moved to Hamburger Dropdown */}
          <nav className="hidden items-center space-x-1.5 text-xs font-bold">
            {navLinks.map((link) => {
              const active = link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xs transition whitespace-nowrap ${
                    active
                      ? 'bg-[#800974] text-white shadow-xs font-bold'
                      : link.highlight
                      ? 'text-[#800974] bg-purple-50 hover:bg-purple-100/80 border border-purple-200 font-bold'
                      : 'text-neutral-700 hover:text-black hover:bg-neutral-100'
                  }`}
                >
                  <link.icon size={14} />
                  <span>{link.title}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Staff Identity & Logout Button */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5 bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-xs">
              <div className="w-7 h-7 rounded-full bg-neutral-200 text-[#800974] flex items-center justify-center font-bold text-xs">
                <User size={14} />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 leading-tight">{session.name}</p>
                <p className="text-[9px] uppercase font-bold tracking-wider text-[#800974]">
                  {session.role.replace(/_/g, ' ')}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 border border-neutral-200 text-neutral-600 hover:text-[#800974] hover:border-purple-300 hover:bg-purple-50 rounded-xs transition flex items-center gap-1"
              title="Sign Out"
            >
              <LogOut size={16} />
              <span className="hidden xl:inline text-xs font-bold">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in Sidebar Navigation */}
      <div
        className={`fixed inset-0 z-50 flex transition-all duration-300 ${
          mobileDrawerOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
        }`}
        aria-hidden={!mobileDrawerOpen}
      >
        <div
          className={`fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-out ${
            mobileDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />

        <aside
          className={`w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto relative z-10 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
            mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-neutral-100">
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

            <div className="px-5 py-3 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-neutral-900">{session.name}</p>
                <p className="text-[10px] text-[#800974] font-bold uppercase tracking-wider">
                  {session.role.replace(/_/g, ' ')}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs text-red-700 font-bold hover:underline"
              >
                Sign Out
              </button>
            </div>

            <div className="p-4 space-y-1">
              {navLinks.map((link) => {
                const active = link.exact
                  ? pathname === link.href
                  : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={true}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[15px] font-bold transition ${
                      active
                        ? 'bg-[#800974] text-white'
                        : 'text-neutral-900 hover:text-[#800974] hover:bg-neutral-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <link.icon size={17} />
                      <span>{link.title}</span>
                    </div>
                    <ChevronRight size={15} />
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Editorial Content Area */}
      <main className="flex-1 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
        {children}
      </main>

      {/* Editorial CMS Footer */}
      <footer className="border-t border-[#e5e5e3] bg-white py-4 text-center text-xs text-neutral-500">
        <p>© {new Date().getFullYear()} Business Desk Global — Secure Editorial Publishing Platform.</p>
      </footer>
    </div>
  );
}
