'use client';

import { useState } from 'react';
import Link from 'next/link';

const SAMPLE_FOUNDERS = [
  {
    id: 'REC-001',
    slug: 'kumaresh-singha',
    name: 'Kumaresh Singha',
    role: 'Founder',
    company: 'Hold Up',
    industry: 'Media & Publishing',
    stage: 'Early Stage',
    location: 'India',
    image: '/images/founders/kumaresh-singha.jpg',
    imgPosition: 'object-center scale-90 translate-x-5',
    descriptor: 'Building an independent editorial archive for entrepreneurial journeys.',
  },
  {
    id: 'REC-002',
    slug: 'kumaresh-singha',
    name: 'Arjun Mehta',
    role: 'Co-Founder',
    company: 'Atelier North',
    industry: 'Design & Manufacturing',
    stage: 'Growth Stage',
    location: 'India',
    image: '/images/founders/arjun-mehta.jpg',
    imgPosition: 'object-[75%_20%]',
    descriptor: 'Scaling a design-led manufacturing studio from a two-person workshop.',
  },
  {
    id: 'REC-003',
    slug: 'kumaresh-singha',
    name: 'Rhea Sen',
    role: 'Founder',
    company: 'Kora Labs',
    industry: 'Technology & AI',
    stage: 'Early Stage',
    location: 'India',
    image: '/images/founders/rhea-sen.jpg',
    imgPosition: 'object-[75%_20%]',
    descriptor: 'Navigating early product pivots, capital discipline, and quiet leadership.',
  },
];

export default function ArchivePage() {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('All');

  const industries = ['All', ...Array.from(new Set(SAMPLE_FOUNDERS.map((f) => f.industry)))];

  const filtered = SAMPLE_FOUNDERS.filter((f) => {
    const matchesQuery =
      !query ||
      f.name.toLowerCase().includes(query.toLowerCase()) ||
      f.company.toLowerCase().includes(query.toLowerCase()) ||
      f.descriptor.toLowerCase().includes(query.toLowerCase());
    const matchesIndustry = industry === 'All' || f.industry === industry;
    return matchesQuery && matchesIndustry;
  });

  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B08D57]">
            The Archive
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            THE FOUNDERS CLUB
          </h1>
          <p className="mt-3 font-[family-name:var(--font-serif)] text-base sm:text-lg text-[#6E6E6E] max-w-2xl">
            A permanent, searchable index of documented founders and the
            decisions that shaped their businesses.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="py-6 border-b border-[#0D0D0D]/10 flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by founder name, company, or topic..."
            aria-label="Search archive"
            className="w-full sm:max-w-sm bg-transparent border border-[#0D0D0D]/25 px-4 py-2.5 text-sm placeholder:text-[#6E6E6E] focus:outline-none focus:border-[#B08D57]"
          />

          <div className="flex flex-wrap items-center gap-2">
            {industries.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => setIndustry(ind)}
                className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                  industry === ind
                    ? 'border-[#0D0D0D] bg-[#0D0D0D] text-[#F5F4F0]'
                    : 'border-[#0D0D0D]/20 text-[#6E6E6E] hover:border-[#0D0D0D] hover:text-[#0D0D0D]'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Founder Cards */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="font-[family-name:var(--font-display-serif)] text-2xl">
              No matching records found.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIndustry('All');
              }}
              className="border border-[#0D0D0D] px-5 py-2 text-xs uppercase tracking-[0.16em] hover:bg-[#0D0D0D] hover:text-[#F5F4F0] transition-colors"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 pt-10">
            {filtered.map((founder) => (
              <Link
                key={founder.id}
                href={`/founders/archive/${founder.slug}`}
                className="group block border border-[#B08D57]/35 hover:border-[#B08D57] bg-white/50 p-4 space-y-4 transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/4.5] bg-[#0D0D0D] overflow-hidden border border-[#B08D57]/60 group-hover:border-[#B08D57] transition-colors">
                  <img
                    src={founder.image}
                    alt={founder.name}
                    className={`h-full w-full object-cover ${founder.imgPosition} grayscale contrast-125 transition-transform duration-500 group-hover:scale-[1.03]`}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#B08D57]">
                    <span>{founder.id}</span>
                    <span>{founder.industry}</span>
                  </div>
                  <h2 className="font-[family-name:var(--font-display-serif)] text-xl group-hover:text-[#B08D57] transition-colors">
                    {founder.name}
                  </h2>
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#6E6E6E]">
                    {founder.role}, {founder.company}
                  </p>
                  <p className="text-xs text-[#0D0D0D]/75 leading-relaxed pt-1 line-clamp-2">
                    {founder.descriptor}
                  </p>
                  <div className="pt-3">
                    <span className="inline-block px-5 py-2.5 text-xs uppercase tracking-[0.16em] border border-[#B08D57]/60 text-[#0D0D0D] group-hover:border-[#0D0D0D] group-hover:bg-[#0D0D0D] group-hover:text-[#F5F4F0] transition-colors">
                      View Profile →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Join THE FOUNDERS CLUB CTA */}
        <div className="mt-16 border-t border-[#0D0D0D]/15 pt-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B08D57]">
              Join The Club
            </p>
            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl tracking-tight">
              Are you building a business worth documenting?
            </h2>
            <p className="text-sm text-[#6E6E6E] leading-relaxed">
              Apply to participate in THE FOUNDERS CLUB and preserve your
              entrepreneurial journey in our permanent archive.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/founders/contact"
              className="inline-block bg-[#0D0D0D] text-[#F5F4F0] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#B08D57] hover:text-[#0D0D0D] transition-colors"
            >
              Apply to Join
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
