import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import type { Metadata } from 'next';
import { Search as SearchIcon, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Search Business News & Market Archive | Business Desk Global',
  robots: { index: false, follow: true },
};

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', category = '' } = await searchParams;

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });

  const articles = q.trim() && q.trim().length >= 2
    ? await prisma.article.findMany({
        where: {
          status: 'PUBLISHED',
          publishedAt: { lte: new Date() },
          ...(category ? { category: { slug: category } } : {}),
          OR: [
            { title: { contains: q.trim() } },
            { summary: { contains: q.trim() } },
            { tags: { contains: q.trim() } },
          ],
        },
        take: 50,
        orderBy: { publishedAt: 'desc' },
        include: { category: true, author: true },
      })
    : [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Search Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          Search News &amp; Archive
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Search verified reports, financial markets coverage, macroeconomic insights and executive analysis.
        </p>
      </div>

      {/* Search Input Form */}
      <form method="GET" action="/search" className="bg-white p-4 border border-neutral-200 rounded-2xl shadow-2xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SearchIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search companies, ticker symbols, topics or keywords..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-neutral-300 rounded-xl focus:outline-none focus:border-[#800974] focus:ring-1 focus:ring-[#800974]"
          />
        </div>

        <select
          name="category"
          defaultValue={category}
          className="border border-neutral-300 px-4 py-2.5 text-sm rounded-xl bg-white text-neutral-700 focus:outline-none focus:border-[#800974]"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="bg-[#800974] hover:bg-[#590061] text-white font-bold px-6 py-2.5 text-sm rounded-xl transition shadow-xs"
        >
          Search
        </button>
      </form>

      {/* Results List */}
      <div>
        {q ? (
          <div>
            <p className="text-xs text-neutral-500 mb-4">
              Found {articles.length} result{articles.length === 1 ? '' : 's'} for &ldquo;{q}&rdquo;
            </p>

            {articles.length === 0 ? (
              <div className="py-16 text-center text-neutral-500 bg-white border border-neutral-200 p-8 rounded-2xl">
                <p className="text-base font-bold text-neutral-800">No matching articles found.</p>
                <p className="text-xs text-neutral-400 mt-1">
                  Try checking your spelling or using more general financial terms.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white border border-neutral-200/90 p-5 rounded-2xl shadow-2xs flex flex-col sm:flex-row gap-5 group"
                  >
                    {art.featuredImage && (
                      <div className="relative w-full sm:w-48 aspect-video shrink-0 bg-neutral-100 rounded-xl overflow-hidden">
                        <Image
                          src={art.featuredImage}
                          alt={art.title}
                          fill
                          className="object-cover group-hover:scale-104 transition duration-300"
                        />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#800974] block mb-1">
                          {art.category.name}
                        </span>
                        <Link href={`/news/${art.slug}`}>
                          <h3 className="text-base font-bold text-neutral-900 group-hover:text-[#800974] transition leading-snug">
                            {art.title}
                          </h3>
                        </Link>
                        <p className="text-xs text-neutral-600 line-clamp-2 mt-1.5 leading-relaxed">
                          {art.summary}
                        </p>
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between">
                        <span>By {art.author.name}</span>
                        <div className="flex items-center gap-1">
                          <Clock size={11} />
                          <span>
                            {art.publishedAt
                              ? new Intl.DateTimeFormat('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                }).format(new Date(art.publishedAt))
                              : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-neutral-400 text-center py-12 bg-neutral-50/50 rounded-2xl border border-dashed border-neutral-200">
            Enter keywords, company names, or topics above to browse the Business Desk Global archives.
          </div>
        )}
      </div>
    </div>
  );
}
