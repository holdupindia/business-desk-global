import Link from 'next/link';
import { Mail, Globe2, Shield, ArrowRight, TrendingUp, Newspaper } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-config';

export default async function Footer() {
  const settings = await getSiteSettings();

  const businessSections = [
    { name: 'Markets', href: '/category/markets' },
    { name: 'Business', href: '/category/business' },
    { name: 'Economy', href: '/category/economy' },
    { name: 'Technology & AI', href: '/category/technology' },
    { name: 'Executive Leadership', href: '/category/leadership' },
    { name: 'Startups & VC', href: '/category/startups' },
    { name: 'Industry & Supply Chains', href: '/category/industry' },
    { name: 'Energy & Transition', href: '/category/energy' },
    { name: 'Sustainability & ESG', href: '/category/sustainability' },
    { name: 'Opinion & Analysis', href: '/category/opinion' },
  ];

  const regionalHubs = [
    { name: 'North America', href: '/edition/north-america' },
    { name: 'Europe & UK', href: '/edition/europe' },
    { name: 'Asia-Pacific', href: '/edition/asia-pacific' },
    { name: 'Emerging Markets', href: '/edition/emerging-markets' },
  ];

  const editorialLinks = [
    { name: 'About Us', href: '/about' },
    { name: 'Editorial Standards', href: '/editorial-policy' },
    { name: 'Corrections Policy', href: '/corrections-policy' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
  ];

  return (
    <footer className="hidden md:block bg-neutral-950 text-neutral-300 mt-20 border-t border-neutral-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-neutral-800">
          {/* Brand Col */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex flex-col leading-none">
              <span className="font-anton text-2xl sm:text-3xl tracking-tight text-white uppercase leading-[0.9]">
                Business Desk
              </span>
              <div className="flex items-center leading-none mt-1 sm:mt-1.5">
                <span className="font-anton text-lg sm:text-2xl tracking-tight text-[#a825b4] uppercase leading-[0.9]">
                  Global
                </span>
                <svg
                  className="h-4 sm:h-5 w-auto text-[#a825b4] inline-block ml-0.5 -translate-y-px animate-cursor-blink"
                  viewBox="0 0 24 36"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <polygon points="10,2 22,2 14,34 2,34" />
                </svg>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-sm leading-relaxed">
              Global business intelligence, financial market indices, technology innovation, and macroeconomic strategy reported across international financial centers.
            </p>
            <div className="pt-2">
              <Link
                href="/subscribe"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#70007A] hover:bg-[#860092] text-white text-xs font-bold rounded-lg transition shadow-xs"
              >
                <span>Subscribe to Intelligence Brief</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Business Sections */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Markets &amp; Sectors
            </h4>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {businessSections.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-neutral-400 hover:text-white transition py-0.5"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Regional Bureaus */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Global Bureaus
            </h4>
            <ul className="space-y-1.5 text-xs text-neutral-400">
              {regionalHubs.map((hub) => (
                <li key={hub.name}>
                  <Link href={hub.href} className="hover:text-white transition py-0.5 block">
                    {hub.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Institutional / Legal */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Editorial &amp; Governance</h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              {editorialLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="hover:text-white transition">
                    {link.name}
                  </Link>
                </li>
              ))}
              <li className="pt-3 border-t border-neutral-900">
                <Link
                  href="/admin"
                  className="inline-block text-neutral-400 hover:text-[#c24fe0] transition font-medium"
                >
                  Newsroom CMS Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} Business Desk Global Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span>Financial market quotes delayed 15 mins</span>
            <span>New York • London • Singapore • Tokyo</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
