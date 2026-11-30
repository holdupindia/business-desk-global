'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function HeaderNav({
  categories,
}: {
  categories: Category[];
  regions?: { id: string; name: string; slug: string }[];
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Navigation order from screenshots:
  // Home, Markets, Business, Economy, Technology, Leadership, Startups, Industry, Opinion, Video
  const defaultNavOrder = [
    { name: 'Home', href: '/' },
    { name: 'Markets', href: '/category/markets' },
    { name: 'Business', href: '/category/business' },
    { name: 'Economy', href: '/category/economy' },
    { name: 'Technology', href: '/category/technology' },
    { name: 'Leadership', href: '/category/leadership' },
    { name: 'Startups', href: '/category/startups' },
    { name: 'Industry', href: '/category/industry' },
    { name: 'Opinion', href: '/category/opinion' },
    { name: 'Video', href: '/category/video' },
  ];

  return (
    <nav className="w-full bg-[#70007A] text-white shadow-sm border-t border-purple-800/40">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Desktop Horizontal Navigation */}
        <div className="hidden md:flex items-center space-x-1 lg:space-x-2 overflow-x-auto no-scrollbar py-1.5 text-[13.5px] font-medium tracking-wide">
          {defaultNavOrder.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`px-3.5 py-1.5 rounded transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-white/20 text-white font-bold shadow-xs'
                    : 'text-purple-100/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Mobile Horizontal Scrollable Categories */}
        <div className="md:hidden flex items-center space-x-2 overflow-x-auto no-scrollbar py-2 text-[13px]">
          {defaultNavOrder.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`px-3 py-1 rounded transition whitespace-nowrap text-xs font-semibold ${
                  isActive
                    ? 'bg-white/25 text-white'
                    : 'text-purple-100/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
