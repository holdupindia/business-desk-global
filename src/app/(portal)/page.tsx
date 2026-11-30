import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import MarketSnapshotWidget from '@/components/MarketSnapshotWidget';
import { 
  TrendingUp, 
  ArrowRight, 
  Globe2, 
  Rocket, 
  Leaf, 
  Clock, 
  BarChart3 
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let leadStory = null;
  let secondaryStories: any[] = [];
  let topStories: any[] = [];
  let activeLead = null;

  try {
    const results = await Promise.all([
      prisma.article.findFirst({
        where: {
          status: 'PUBLISHED',
          isLeadStory: true,
        },
        include: { category: true, author: true },
      }),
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
      prisma.article.findMany({
        where: {
          status: 'PUBLISHED',
          isLeadStory: false,
          isFeatured: false,
        },
        take: 12,
        orderBy: { publishedAt: 'desc' },
        include: { category: true },
      }),
    ]);
    leadStory = results[0];
    secondaryStories = results[1];
    topStories = results[2];

    activeLead = leadStory || (await prisma.article.findFirst({
      where: { status: 'PUBLISHED' },
      include: { category: true, author: true },
    }));
  } catch (e) {
    console.warn('Database not connected during static generation, dynamic fallback active.');
  }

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
      {/* Full-width Lead Story on top, remaining hero items aligned cleanly underneath */}
      <div className="space-y-8">
        {/* Full-Width Lead Story Card */}
        {activeLead && (
          <div className="relative w-full rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] bg-neutral-900 group shadow-sm flex flex-col justify-end p-6 sm:p-10 lg:p-12">
            {/* Background Image */}
            {activeLead.featuredImage && (
              <Image
                src={activeLead.featuredImage}
                alt={activeLead.title}
                fill
                priority
                sizes="(max-width: 1240px) 100vw, 1240px"
                className="object-cover opacity-65 group-hover:scale-103 transition-transform duration-500 ease-out"
              />
            )}
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-transparent" />

            {/* Card Content */}
            <div className="relative z-10 max-w-3xl space-y-3 sm:space-y-4">
              {/* Category Badge */}
              <div>
                <span className="inline-block px-3 py-1 text-xs font-bold text-white bg-[#70007A] rounded-md tracking-wide">
                  {activeLead.category.name}
                </span>
              </div>

              {/* Headline */}
              <Link href={`/news/${activeLead.slug}`} className="block">
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.15] tracking-tight group-hover:text-neutral-100 transition">
                  {activeLead.title}
                </h1>
              </Link>

              {/* Subtitle */}
              {activeLead.subtitle && (
                <p className="text-xs sm:text-base text-neutral-300 line-clamp-2 leading-relaxed max-w-2xl">
                  {activeLead.subtitle}
                </p>
              )}

              {/* Read Full Story Button & Carousel Dots */}
              <div className="flex items-center justify-between pt-2">
                <Link
                  href={`/news/${activeLead.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-[#70007A] hover:bg-[#590061] text-white text-xs sm:text-sm font-bold rounded-lg transition"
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

        {/* Secondary Stories & Market/Subscribe aligned underneath */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Secondary 3 Stacked Stories */}
          <div className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-3.5">
            {secondaryStories.map((story) => (
              <Link
                key={story.id}
                href={`/news/${story.slug}`}
                className="group flex gap-3.5 sm:gap-4 items-center p-3 rounded-2xl bg-white border border-neutral-200/80 hover:border-purple-200 hover:shadow-sm transition-all duration-300 min-w-0"
              >
                {story.featuredImage && (
                  <div className="relative w-24 sm:w-36 aspect-video shrink-0 rounded-xl overflow-hidden bg-neutral-100">
                    <Image
                      src={story.featuredImage}
                      alt={story.title}
                      fill
                      sizes="(max-width: 640px) 96px, 144px"
                      className="object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1">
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

          {/* Market Snapshot & Newsletter Banner aligned side-by-side on desktop */}
          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
            {/* Market Snapshot Live Automated Widget */}
            <MarketSnapshotWidget />

            {/* Subscribe to Business Desk Global Promo Box */}
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#400049] to-[#1c0022] p-6 text-white shadow-sm flex flex-col justify-between">
              {/* Background globe visual hint */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full border border-purple-400/20 opacity-30 pointer-events-none" />
              <div className="relative z-10 space-y-3">
                <h4 className="text-base font-bold tracking-tight text-white leading-snug">
                  Subscribe to<br />Business Desk Global
                </h4>
                <p className="text-xs text-purple-200 leading-relaxed">
                  Get the top business stories, market updates and insights delivered to your inbox.
                </p>
              </div>
              <div className="relative z-10 pt-4">
                <Link
                  href="/subscribe"
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 bg-white hover:bg-neutral-100 text-[#70007A] text-xs font-bold rounded-lg shadow transition"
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

        {/* 12 Recent Articles in 4 Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topStories.map((story) => (
            <Link
              key={story.id}
              href={`/news/${story.slug}`}
              className="group bg-white border border-neutral-200/80 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md hover:border-purple-200 hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
            >
              {story.featuredImage && (
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <Image
                    src={story.featuredImage}
                    alt={story.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition duration-500 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#70007A] text-[10px] font-bold text-white uppercase tracking-wider shadow-xs">
                    {story.category.name}
                  </span>
                </div>
              )}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  {!story.featuredImage && (
                    <span className="text-[11px] font-bold text-[#70007A] uppercase tracking-wider block">
                      {story.category.name}
                    </span>
                  )}
                  <h3 className="text-[15px] font-bold text-neutral-900 group-hover:text-[#70007A] transition line-clamp-2 leading-snug">
                    {story.title}
                  </h3>
                  {(story.subtitle || story.content) && (
                    <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {story.subtitle || story.content.replace(/<[^>]+>/g, '').trim()}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-[11px] text-neutral-500">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    <span>3 min read</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#70007A] group-hover:translate-x-0.5 transition-transform">
                    <span>Read</span>
                    <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
