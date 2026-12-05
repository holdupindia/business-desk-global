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
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: 'Category Not Found' };

  const description = category.description || `Latest ${category.name} news, market analysis and intelligence.`;
  return {
    title: `${category.name} | Business Desk Global`,
    description,
    alternates: {
      canonical: `/category/${slug}`,
    },
    openGraph: {
      title: `${category.name} | Business Desk Global`,
      description,
      type: 'website',
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const articles = await prisma.article.findMany({
    where: {
      categoryId: category.id,
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
    },
    orderBy: { publishedAt: 'desc' },
    include: { author: true, region: true },
  });

  return (
    <div className="space-y-8">
      {/* Category Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-sm text-neutral-500 mt-1 max-w-2xl">{category.description}</p>
        )}
      </div>

      {articles.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50">
          <p className="text-lg font-bold text-neutral-700">No articles currently published in this section.</p>
          <p className="text-xs text-neutral-500 mt-1">Our editorial desk is actively compiling market updates.</p>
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
                  <span className="text-[11px] font-bold text-[#800974] uppercase tracking-wider block mb-1.5">
                    {category.name}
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
