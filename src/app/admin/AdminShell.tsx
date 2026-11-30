'use client';

import { useState } from 'react';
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

export default function AdminShell({
  session,
  children,
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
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
        <div className="border-b border-[#f0f0ee] bg-[#fafaf9] text-xs text-neutral-600">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-bold text-[#70007A] tracking-wide uppercase text-[10px] bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-xs">
                Newsroom CMS
              </span>
              <span className="hidden sm:inline text-neutral-300">|</span>
              <span className="hidden sm:inline text-neutral-500 text-[11px]">
                Business Desk Global — Digital Publishing &amp; Editorial Management System
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/"
                target="_blank"
                className="text-[#70007A] hover:text-[#4a0052] font-bold text-xs flex items-center gap-1.5 transition"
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
            {/* Mobile Hamburger toggle */}
            <button
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              className="lg:hidden p-2 text-neutral-700 hover:text-black rounded-sm border border-neutral-200"
              aria-label="Open Menu"
            >
              {mobileDrawerOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Editorial Brand Title */}
            <Link href="/admin" className="flex items-center">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-neutral-900 flex items-center">
                <span>Business Desk</span>
                <span className="ml-1 flex items-center">
                  <span>Global</span>
                  <span className="inline-block w-2.5 h-4 ml-1 bg-[#70007A] transform -skew-x-18 rounded-[1px]" />
                </span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-[#70007A] uppercase border-l-2 border-[#70007A] pl-2.5 ml-2.5 hidden sm:inline">
                EDITORIAL CMS
              </span>
            </Link>
          </div>

          {/* Center: Navigation Links in unified bar */}
          <nav className="hidden lg:flex items-center space-x-1.5 text-xs font-bold">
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
                      ? 'bg-[#70007A] text-white shadow-xs font-bold'
                      : link.highlight
                      ? 'text-[#70007A] bg-purple-50 hover:bg-purple-100/80 border border-purple-200 font-bold'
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
              <div className="w-7 h-7 rounded-full bg-neutral-200 text-[#70007A] flex items-center justify-center font-bold text-xs">
                <User size={14} />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-neutral-900 leading-tight">{session.name}</p>
                <p className="text-[9px] uppercase font-bold tracking-wider text-[#70007A]">
                  {session.role.replace(/_/g, ' ')}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 border border-neutral-200 text-neutral-600 hover:text-[#70007A] hover:border-purple-300 hover:bg-purple-50 rounded-xs transition flex items-center gap-1"
              title="Sign Out"
            >
              <LogOut size={16} />
              <span className="hidden xl:inline text-xs font-bold">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileDrawerOpen && (
        <div className="lg:hidden bg-white border-b border-neutral-300 shadow-lg p-4 space-y-2 text-sm font-semibold">
          <div className="pb-3 border-b border-neutral-100 flex items-center justify-between">
            <div>
              <p className="font-bold text-neutral-900">{session.name}</p>
              <p className="text-xs text-[#70007A] font-bold">{session.role.replace(/_/g, ' ')}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-red-700 font-bold hover:underline"
            >
              Sign Out
            </button>
          </div>

          <div className="pt-2 space-y-1">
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
                  className={`flex items-center justify-between p-2.5 rounded-xs transition ${
                    active
                      ? 'bg-[#70007A] text-white font-bold'
                      : 'text-neutral-800 hover:bg-neutral-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <link.icon size={16} />
                    <span>{link.title}</span>
                  </div>
                  <ChevronRight size={14} />
                </Link>
              );
            })}
          </div>
        </div>
      )}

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
