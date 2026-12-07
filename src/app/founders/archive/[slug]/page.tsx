import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { ensureFoundersSeeded } from '@/lib/founders-seed';

const FOUNDERS_DATA: Record<
  string,
  {
    id: string;
    name: string;
    role: string;
    company: string;
    location: string;
    industry: string;
    portrait: string;
    quote: string;
    bio: string;
    themes: string[];
    milestones: { year: string; event: string }[];
    writtenProfile: string[];
  }
> = {
  'kumaresh-singha': {
    id: 'REC-001',
    name: 'Kumaresh Singha',
    role: 'Founder',
    company: 'Hold Up',
    location: 'India',
    industry: 'Media & Publishing',
    portrait: '/images/founders/kumaresh-singha.jpg',
    quote: 'Every breakthrough has a long chapter no one talks about.',
    bio: 'Kumaresh Singha is the founder of Hold Up, the presenting organisation behind THE FOUNDERS, an independent editorial platform and permanent archive documenting entrepreneurial journeys.',
    themes: ['Editorial Independence', 'Long-Term Institution Building', 'Storytelling'],
    milestones: [
      { year: '2024', event: 'Founded Hold Up as an independent media and production studio.' },
      { year: '2025', event: 'Launched The Business Desk to cover global business and markets.' },
      { year: '2026', event: 'Established THE FOUNDERS as a permanent, searchable founder archive.' },
    ],
    writtenProfile: [
      'Most public narratives around entrepreneurship focus on the outcome: the valuation, the launch day, or the headline. Yet the real decisions that shape a company happen quietly, long before anyone is watching.',
      'Through Hold Up and THE FOUNDERS, Kumaresh set out to build a permanent record that treats founder journeys with documentary care rather than promotional hype.',
    ],
  },
};

export const dynamic = 'force-dynamic';

function getYouTubeEmbedUrl(url?: string) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
}

export default async function FounderProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await ensureFoundersSeeded();

  let dbFounder = null;
  try {
    if (prisma.founder) {
      dbFounder = await prisma.founder.findUnique({ where: { slug } });
    }
  } catch {
    dbFounder = null;
  }
  const founder = dbFounder
    ? {
        id: dbFounder.recordId,
        name: dbFounder.name,
        role: dbFounder.role,
        company: dbFounder.company,
        location: dbFounder.location,
        industry: dbFounder.industry,
        portrait: dbFounder.portrait,
        youtubeUrl: dbFounder.youtubeUrl,
        quote: dbFounder.quoteHighlight
          ? `${dbFounder.quote} ${dbFounder.quoteHighlight}`
          : dbFounder.quote,
        bio: dbFounder.bio,
        themes: JSON.parse(dbFounder.themes || '[]') as string[],
        milestones: JSON.parse(dbFounder.milestones || '[]') as {
          year: string;
          event: string;
        }[],
        writtenProfile: JSON.parse(dbFounder.writtenProfile || '[]') as string[],
      }
    : FOUNDERS_DATA[slug];

  if (!founder) {
    notFound();
  }

  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D]">
      {/* Hero Profile Header */}
      <section className="bg-[#0D0D0D] text-[#F5F4F0] border-b border-[#B08D57]/25">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 md:py-20 grid gap-10 md:grid-cols-12 items-center">
          <div className="md:col-span-5">
            <div className="aspect-[4/5] w-full bg-[#141414] border border-[#F5F4F0]/10 overflow-hidden">
              <img
                src={founder.portrait}
                alt={founder.name}
                className="h-full w-full object-cover object-top grayscale contrast-125"
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
              {founder.id} · {founder.industry} · {founder.location}
            </p>
            <h1 className="font-[family-name:var(--font-display-serif)] text-4xl sm:text-5xl lg:text-6xl tracking-tight">
              {founder.name}
            </h1>
            <p className="text-sm uppercase tracking-[0.18em] text-[#6E6E6E]">
              {founder.role}, {founder.company}
            </p>
            <p className="font-[family-name:var(--font-serif)] text-lg text-[#F5F4F0]/85 leading-relaxed max-w-xl">
              {founder.bio}
            </p>

            <div className="pt-2 flex flex-wrap gap-2">
              {founder.themes.map((theme) => (
                <span
                  key={theme}
                  className="border border-[#F5F4F0]/20 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#F5F4F0]/80"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Conversation Video Section */}
      <section className="bg-[#0D0D0D] text-[#F5F4F0] border-b border-[#B08D57]/25">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 sm:py-16 space-y-6">
          <div className="flex items-baseline justify-between border-b border-[#F5F4F0]/15 pb-3">
            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl">
              Founder Conversation
            </h2>
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#B08D57]">
              Documentary Film
            </span>
          </div>
          {(() => {
            const embedUrl = getYouTubeEmbedUrl(
              'youtubeUrl' in founder ? founder.youtubeUrl : undefined
            );
            if (embedUrl) {
              return (
                <div className="aspect-video w-full bg-[#141414] border border-[#F5F4F0]/15 overflow-hidden">
                  <iframe
                    src={embedUrl}
                    title={`${founder.name} — Founder Conversation`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full grayscale contrast-125"
                  />
                </div>
              );
            }
            return (
              <div className="aspect-video w-full bg-[#141414] border border-[#F5F4F0]/15 flex flex-col items-center justify-center p-6 text-center space-y-2">
                <p className="font-[family-name:var(--font-display-serif)] text-xl text-[#F5F4F0]">
                  Conversation Video Player
                </p>
                <p className="text-xs text-[#6E6E6E]">
                  Video embed and chapter markers will load here from the archive record.
                </p>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Written Profile & Milestones */}
      <section className="bg-[#F5F4F0] text-[#0D0D0D]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 space-y-14">
          <blockquote className="border-l-2 border-[#B08D57] pl-6 font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl leading-snug">
            “{founder.quote}”
          </blockquote>

          <div className="space-y-6 font-[family-name:var(--font-serif)] text-lg leading-relaxed text-[#0D0D0D]/85">
            {founder.writtenProfile.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="border-t border-[#0D0D0D]/15 pt-10 space-y-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
              Milestones
            </h2>
            <div className="divide-y divide-[#0D0D0D]/10 border-t border-b border-[#0D0D0D]/10">
              {founder.milestones.map((m) => (
                <div
                  key={m.year}
                  className="py-4 grid grid-cols-12 gap-4 items-baseline"
                >
                  <span className="col-span-3 sm:col-span-2 text-xs uppercase tracking-[0.16em] text-[#B08D57]">
                    {m.year}
                  </span>
                  <p className="col-span-9 sm:col-span-10 text-sm text-[#0D0D0D]/85">
                    {m.event}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
