import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import type { Metadata } from 'next';
import { Clock } from 'lucide-react';

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const region = await prisma.region.findUnique({ where: { slug } });
  if (!region) return { title: 'Edition Not Found' };

  const description = region.description || `Latest business news, economic updates and market coverage from ${region.name}.`;
  return {
    title: `${region.name} Edition | Business Desk Global`,
    description,
    alternates: {
      canonical: `/edition/${slug}`,
    },
    openGraph: {
      title: `${region.name} Edition | Business Desk Global`,
      description,
      type: 'website',
    },
  };
}

export default async function EditionPage({ params }: Props) {
  const { slug } = await params;

  const region = await prisma.region.findUnique({
    where: { slug },
  });

  if (!region) {
    notFound();
  }

  const articles = await prisma.article.findMany({
    where: {
      regionId: region.id,
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
    },
    orderBy: { publishedAt: 'desc' },
    include: { author: true, category: true },
  });

  return (
    <div className="space-y-8">
      {/* Edition Header */}
      <div className="border-b border-neutral-200 pb-4">
        <span className="text-xs uppercase font-bold text-[#800974] tracking-wider">Regional Hub</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
          {region.name} Edition
        </h1>
        {region.description && (
          <p className="text-sm text-neutral-500 mt-1 max-w-2xl">{region.description}</p>
        )}
      </div>

      {articles.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50">
          <p className="text-lg font-bold text-neutral-700">No coverage currently published for {region.name}.</p>
          <p className="text-xs text-neutral-500 mt-1">Our international bureaus are compiling regional reporting.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((art) => (
            <article
              key={art.id}
              className="bg-white border border-neutral-200/90 rounded-2xl overflow-hidden shadow-2xs flex flex-col group"
            >
              {art.featuredImage && (
                <div className="relative aspect-video w-full bg-neutral-100">
                  <Image
                    src={art.featuredImage}
                    alt={art.title}
                    fill
                    className="object-cover group-hover:scale-104 transition duration-300"
                  />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#800974] block mb-1.5">
                    {art.category.name}
                  </span>
                  <Link href={`/news/${art.slug}`}>
                    <h2 className="text-base font-bold text-neutral-900 group-hover:text-[#800974] transition leading-snug">
                      {art.title}
                    </h2>
                  </Link>
                  <p className="text-xs text-neutral-600 line-clamp-2 mt-2 leading-relaxed">
                    {art.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-neutral-100 text-[11px] text-neutral-400 flex justify-between items-center">
                  <span>By {art.author.name}</span>
                  <div className="flex items-center gap-1">
                    <Clock size={11} />
                    <span>
                      {art.publishedAt
                        ? new Date(art.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })
                        : ''}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
