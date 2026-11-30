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
    <div className="w-full border-b border-neutral-100">
      {/* Desktop Horizontal Navigation */}
      <div className="hidden md:flex items-center space-x-6 lg:space-x-8 overflow-x-auto no-scrollbar py-3 text-[14px]">
        {defaultNavOrder.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`font-semibold pb-1.5 transition whitespace-nowrap ${
                isActive
                  ? 'text-[#70007A] border-b-2 border-[#70007A]'
                  : 'text-neutral-700 hover:text-[#70007A]'
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      {/* Mobile Horizontal Scrollable Categories */}
      <div className="md:hidden flex items-center space-x-5 overflow-x-auto no-scrollbar py-2.5 text-[14px]">
        {defaultNavOrder.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`font-bold pb-1 transition whitespace-nowrap text-sm ${
                isActive
                  ? 'text-[#70007A] border-b-2 border-[#70007A]'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
