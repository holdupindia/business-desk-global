import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import { 
  TrendingUp, 
  ArrowRight, 
  Globe2, 
  Rocket, 
  Leaf, 
  Clock, 
  BarChart3 
} from 'lucide-react';

export const revalidate = 60;

export default async function HomePage() {
  // Query lead story, top stories, and categorized stories
  const [leadStory, secondaryStories, topStories] = await Promise.all([
    // Lead story: "Global Markets Rally on Strong US Jobs Data"
    prisma.article.findFirst({
      where: {
        status: 'PUBLISHED',
        isLeadStory: true,
      },
      include: { category: true, author: true },
    }),
    // 3 Secondary stories for the middle column in hero:
    // AI Investment Surges, Global Trade Outlook, Sustainability Moves...
    prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        isLeadStory: false,
        isFeatured: true,
      },
      take: 3,
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    }),
    // Top stories 4-column row:
    // Oil Prices, Apple Expands India, Global Investors Bet Big on Clean Energy, Why Resilient Leadership Matters
    prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        isLeadStory: false,
        isFeatured: false,
      },
      take: 4,
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    }),
  ]);

  // Fallback if leadStory not found
  const activeLead = leadStory || (await prisma.article.findFirst({
    where: { status: 'PUBLISHED' },
    include: { category: true, author: true },
  }));

  // Quick category shortcuts for mobile view
  const mobileShortcuts = [
    { label: 'Market Snapshot', icon: BarChart3, href: '/category/markets' },
    { label: 'Global Economy', icon: Globe2, href: '/category/economy' },
    { label: 'Startups', icon: Rocket, href: '/category/startups' },
    { label: 'Sustainability', icon: Leaf, href: '/category/sustainability' },
  ];

  // Live Market Snapshot numbers from the screenshot:
  const marketTickers = [
    { symbol: 'S&P 500', value: '6,814.20', change: '+0.72%' },
    { symbol: 'Nasdaq', value: '21,299.14', change: '+0.91%' },
    { symbol: 'FTSE 100', value: '7,577.95', change: '+0.34%' },
    { symbol: 'Nikkei 225', value: '50,323.91', change: '+1.12%' },
  ];

  return (
    <div className="space-y-10">
      {/* ================= HERO SECTION ================= */}
      {/* Desktop: 3 Columns (Lead Story 5.5 cols, Secondary 3.5 cols, Market/Newsletter 3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left: Lead Story Card with Dark Overlay & Wall Street image */}
        <div className="lg:col-span-6 xl:col-span-6">
          {activeLead && (
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-neutral-900 group shadow-sm flex flex-col justify-end p-6 sm:p-8">
              {/* Background Image */}
              {activeLead.featuredImage && (
                <Image
                  src={activeLead.featuredImage}
                  alt={activeLead.title}
                  fill
                  priority
                  className="object-cover opacity-65 group-hover:scale-103 transition-transform duration-500 ease-out"
                />
              )}
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />

              {/* Card Content */}
              <div className="relative z-10 space-y-3 sm:space-y-4">
                {/* Category Badge */}
                <div>
                  <span className="inline-block px-2.5 py-1 text-xs font-bold text-white bg-[#70007A] rounded-md tracking-wide">
                    {activeLead.category.name}
                  </span>
                </div>

                {/* Headline */}
                <Link href={`/news/${activeLead.slug}`} className="block">
                  <h1 className="text-2xl sm:text-3xl lg:text-3.5xl font-extrabold text-white leading-[1.2] tracking-tight group-hover:text-neutral-100 transition">
                    {activeLead.title}
                  </h1>
                </Link>

                {/* Subtitle */}
                {activeLead.subtitle && (
                  <p className="text-xs sm:text-sm text-neutral-300 line-clamp-2 leading-relaxed">
                    {activeLead.subtitle}
                  </p>
                )}

                {/* Read Full Story Button & Carousel Dots */}
                <div className="flex items-center justify-between pt-2">
                  <Link
                    href={`/news/${activeLead.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 bg-[#70007A] hover:bg-[#590061] text-white text-xs sm:text-sm font-bold rounded-lg transition"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight size={16} />
                  </Link>

                  {/* Indicators / Slider dots */}
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#70007A]"></span>
                    <span className="w-2 h-2 rounded-full bg-white/40"></span>
                    <span className="w-2 h-2 rounded-full bg-white/40"></span>
                    <span className="w-2 h-2 rounded-full bg-white/40"></span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center / Secondary 3 Stacked Stories (Visible in desktop hero, or under hero) */}
        <div className="lg:col-span-3 space-y-5">
          {secondaryStories.map((story) => (
            <Link
              key={story.id}
              href={`/news/${story.slug}`}
              className="group flex gap-3.5 sm:gap-4 items-start"
            >
              {story.featuredImage && (
                <div className="relative w-28 sm:w-32 aspect-video shrink-0 rounded-xl overflow-hidden bg-neutral-100">
                  <Image
                    src={story.featuredImage}
                    alt={story.title}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
              )}
              <div className="flex-1 space-y-1">
                <span className="text-[11px] font-bold text-[#70007A] uppercase tracking-wider block">
                  {story.category.name}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#70007A] transition line-clamp-2 leading-snug">
                  {story.title}
                </h3>
                <div className="flex items-center gap-1 text-[11px] text-neutral-500 pt-1">
                  <Clock size={12} />
                  <span>4 min read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Right Column: Market Snapshot & Newsletter Banner */}
        <div className="lg:col-span-3 space-y-5">
          {/* Market Snapshot Widget */}
          <div className="bg-white border border-neutral-200/90 rounded-2xl p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-extrabold text-neutral-900">
                Market Snapshot
              </h3>
              <BarChart3 size={18} className="text-[#70007A]" />
            </div>

            <div className="divide-y divide-neutral-100 mt-2">
              {marketTickers.map((ticker) => (
                <div
                  key={ticker.symbol}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-neutral-800">{ticker.symbol}</span>
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold text-neutral-900">{ticker.value}</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-0.5">
                      <span className="text-[9px]">▲</span>
                      <span>{ticker.change}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subscribe to Business Desk Global Promo Box */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#400049] to-[#1c0022] p-5 text-white shadow-sm">
            {/* Background globe visual hint */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full border border-purple-400/20 opacity-30 pointer-events-none" />
            <div className="relative z-10 space-y-2.5">
              <h4 className="text-sm font-bold tracking-tight text-white leading-snug">
                Subscribe to<br />Business Desk Global
              </h4>
              <p className="text-[11px] text-purple-200 leading-relaxed">
                Get the top business stories, market updates and insights delivered to your inbox.
              </p>
              <div className="pt-2">
                <Link
                  href="/subscribe"
                  className="inline-flex items-center justify-between w-full px-4 py-2 bg-white hover:bg-neutral-100 text-[#70007A] text-xs font-bold rounded-lg shadow transition"
                >
                  <span>Subscribe Now</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ================= MOBILE PILL SHORTCUTS ================= */}
      {/* 4 Cards (Market Snapshot, Global Economy, Startups, Sustainability) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {mobileShortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center justify-center p-4 bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-xs rounded-xl transition text-center group"
            >
              <div className="p-2.5 rounded-lg text-[#70007A] group-hover:scale-110 transition-transform">
                <Icon size={24} strokeWidth={2} />
              </div>
              <span className="text-xs font-bold text-neutral-800 group-hover:text-[#70007A] transition mt-1">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* ================= TOP STORIES SECTION ================= */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight">
            Top Stories
          </h2>
          <Link
            href="/category/markets"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#70007A] hover:underline"
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* 4 Column Cards as shown in screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topStories.map((story) => (
            <Link
              key={story.id}
              href={`/news/${story.slug}`}
              className="group flex flex-col space-y-3"
            >
              {story.featuredImage && (
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-neutral-100">
                  <Image
                    src={story.featuredImage}
                    alt={story.title}
                    fill
                    className="object-cover group-hover:scale-104 transition duration-300"
                  />
                </div>
              )}
              <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-[#70007A] uppercase tracking-wider block">
                    {story.category.name}
                  </span>
                  <h3 className="text-sm font-bold text-neutral-900 group-hover:text-[#70007A] transition line-clamp-2 leading-snug">
                    {story.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-neutral-500 pt-1">
                  <Clock size={12} />
                  <span>3 min read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
