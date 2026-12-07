import Link from 'next/link';
import prisma from '@/lib/prisma';
import { ensureFoundersSeeded } from '@/lib/founders-seed';

export const dynamic = 'force-dynamic';

function getYouTubeEmbedUrl(url?: string) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : null;
}

export default async function ConversationsPage() {
  let founders: {
    id: string;
    recordId: string;
    slug: string;
    name: string;
    company: string;
    quote: string;
    quoteHighlight: string;
    descriptor: string;
    youtubeUrl: string;
  }[] = [];

  try {
    if (prisma.founder) {
      await ensureFoundersSeeded();
      founders = await prisma.founder.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
    }
  } catch {
    founders = [];
  }

  const videoFounders = founders.filter((f) => getYouTubeEmbedUrl(f.youtubeUrl));
  const displayList = videoFounders.length > 0 ? videoFounders : founders;

  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
            Founder Conversations
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            Founder Conversations
          </h1>
          <p className="mt-3 font-[family-name:var(--font-serif)] text-base sm:text-lg text-[#6E6E6E] max-w-2xl">
            Long-form documentary conversations exploring origin, difficult
            choices, turning points, and leadership.
          </p>
        </div>

        <div className="divide-y divide-[#0D0D0D]/15">
          {displayList.map((item, idx) => {
            const embedUrl = getYouTubeEmbedUrl(item.youtubeUrl);
            const headline = item.quoteHighlight
              ? `${item.quote} ${item.quoteHighlight}`
              : item.quote;

            return (
              <article
                key={item.id}
                className="py-10 grid gap-6 md:grid-cols-12 items-center"
              >
                {embedUrl ? (
                  <div className="md:col-span-5 aspect-video bg-[#0D0D0D] overflow-hidden border border-[#0D0D0D]/15">
                    <iframe
                      src={embedUrl}
                      title={`${item.name} — Founder Conversation`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full grayscale contrast-125"
                    />
                  </div>
                ) : (
                  <div className="md:col-span-5 aspect-video bg-[#0D0D0D] text-[#F5F4F0] p-5 flex flex-col justify-between">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#B08D57]">
                      Episode {String(idx + 1).padStart(3, '0')}
                    </span>
                    <span className="text-xs text-[#6E6E6E]">
                      Video &amp; Transcript
                    </span>
                  </div>
                )}

                <div className="md:col-span-7 space-y-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#6E6E6E]">
                    {item.name} · {item.company}
                  </p>
                  <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl">
                    {headline}
                  </h2>
                  <p className="text-sm text-[#0D0D0D]/80 leading-relaxed max-w-2xl">
                    {item.descriptor}
                  </p>
                  <Link
                    href={`/founders/archive/${item.slug}`}
                    className="inline-block pt-2 text-xs uppercase tracking-[0.16em] text-[#B08D57] hover:underline"
                  >
                    View Archive Profile →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
