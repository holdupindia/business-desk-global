import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { getSiteSettings } from '@/lib/site-config';
import { Clock, ArrowRight } from 'lucide-react';
import BookmarkButton from '@/components/BookmarkButton';
import ShareButtons from '@/components/ShareButtons';

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
    include: { author: true, category: true },
  });

  if (!article || article.status !== 'PUBLISHED') {
    return { title: 'Article Not Found' };
  }

  const settings = await getSiteSettings();
  const ogTitle = article.seoTitle || article.title;
  const ogDescription =
    article.seoDescription || article.summary || article.subtitle || settings.tagline;
  const ogImage = article.featuredImage
    ? `/api/og-image?url=${encodeURIComponent(article.featuredImage)}`
    : '/b-icon.png';

  return {
    title: ogTitle,
    description: ogDescription,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: `/news/${article.slug}`,
      type: 'article',
      locale: 'en_US',
      siteName: settings.publicationName,
      publishedTime: article.publishedAt?.toISOString(),
      authors: [article.author.name],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    alternates: {
      canonical: article.canonicalUrl || `${process.env.NEXT_PUBLIC_APP_URL || ''}/news/${article.slug}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      category: true,
      region: true,
      author: true,
    },
  });

  if (!article || article.status !== 'PUBLISHED') {
    notFound();
  }

  // Increment view count (skip in development to avoid SQLite writes triggering Turbopack Fast Refresh)
  if (process.env.NODE_ENV === 'production') {
    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });
  }

  // Fetch related articles
  const relatedArticles = await prisma.article.findMany({
    where: {
      status: 'PUBLISHED',
      categoryId: article.categoryId,
      id: { not: article.id },
      publishedAt: { lte: new Date() },
    },
    take: 3,
    orderBy: { publishedAt: 'desc' },
  });

  const settings = await getSiteSettings();
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const articleUrl = `${baseUrl}/news/${article.slug}`;
  const wordCount = article.contentHtml
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        headline: article.title,
        description: article.seoDescription || article.summary,
        image: article.featuredImage ? [article.featuredImage] : [],
        datePublished: article.publishedAt?.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        articleSection: article.category.name,
        keywords: article.tags || undefined,
        wordCount,
        author: [
          {
            '@type': article.author.name === settings.publicationName ? 'Organization' : 'Person',
            name: article.author.name,
          },
        ],
        publisher: {
          '@type': 'NewsMediaOrganization',
          name: settings.publicationName,
          url: baseUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: article.category.name,
            item: `${baseUrl}/category/${article.category.slug}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Article Body */}
        <article className="lg:col-span-8 min-w-0 pt-4 px-5 sm:bg-white sm:border sm:border-neutral-200/90 sm:rounded-2xl sm:p-10 sm:pt-12 sm:shadow-2xs">
          {/* Breadcrumbs & Category Badge */}
          <div className="flex items-center justify-between mb-4">
            <Link
              href={`/category/${article.category.slug}`}
              className="inline-block px-3 py-1 text-xs font-bold text-white bg-[#800974] rounded-md tracking-wide uppercase"
            >
              {article.category.name}
            </Link>
            <div className="flex items-center text-xs text-neutral-500 gap-1.5">
              <Clock size={13} />
              <span>4 min read</span>
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 leading-[1.25] tracking-tight mb-4">
            {article.title}
          </h1>

          {/* Subtitle */}
          {article.subtitle && (
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mb-6 font-normal">
              {article.subtitle}
            </p>
          )}

          {/* Author Byline & Date */}
          <div className="flex flex-wrap items-center justify-between border-y border-neutral-100 py-3.5 my-6 text-xs text-neutral-500 gap-3">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-neutral-900">By {article.author.name}</span>
              {article.author.bio && <span className="text-neutral-400">· {article.author.bio}</span>}
            </div>
            <div className="flex items-center gap-4">
              <span>
                {article.publishedAt
                  ? new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    }).format(new Date(article.publishedAt))
                  : ''}
              </span>
              <ShareButtons title={article.title} slug={article.slug} />
              <BookmarkButton
                article={{
                  id: article.id,
                  slug: article.slug,
                  title: article.title,
                  summary: article.summary,
                  category: article.category.name,
                  featuredImage: article.featuredImage,
                  savedAt: Date.now(),
                }}
              />
            </div>
          </div>

          {/* Featured Image */}
          {article.featuredImage && (
            <div className="my-6">
              <div className="relative aspect-16/9 w-full bg-neutral-100 overflow-hidden rounded-xl">
                <Image
                  src={article.featuredImage}
                  alt={article.imageCaption || article.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover"
                  priority
                />
              </div>
              {(article.imageCaption || article.imageCredit) && (
                <div className="text-xs text-neutral-500 mt-2.5 flex flex-wrap justify-between gap-2">
                  <span>{article.imageCaption}</span>
                  {article.imageCredit && (
                    <span className="text-neutral-400">Credit: {article.imageCredit}</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Lead Summary Callout */}
          <div className="text-[15px] sm:text-lg font-medium text-neutral-800 leading-relaxed mb-7 bg-neutral-50/90 p-4 sm:p-5 rounded-xl border-l-4 border-[#800974]">
            {article.summary}
          </div>

          {/* Article HTML Content */}
          <div
            className="max-w-none text-neutral-800 text-[16.5px] sm:text-[18px] leading-[1.78] break-words [&>p]:mb-5 [&>p]:leading-[1.78] [&>h2]:text-xl [&>h2]:sm:text-2xl [&>h2]:font-extrabold [&>h2]:text-neutral-900 [&>h2]:mt-8 [&>h2]:mb-3 [&>h3]:text-lg [&>h3]:sm:text-xl [&>h3]:font-bold [&>h3]:text-neutral-900 [&>h3]:mt-7 [&>h3]:mb-3 [&>h3]:leading-snug [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-5 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-5 [&>ol]:space-y-2 [&>blockquote]:border-l-4 [&>blockquote]:border-[#800974] [&>blockquote]:pl-4 [&>blockquote]:py-3 [&>blockquote]:pr-4 [&>blockquote]:my-6 [&>blockquote]:bg-purple-50/50 [&>blockquote]:rounded-r-lg [&>blockquote]:italic [&>blockquote]:text-neutral-700 [&>a]:text-[#800974] [&>a]:underline"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />
        </article>

        {/* Right Sidebar: Related & Market Widget */}
        <aside className="lg:col-span-4 min-w-0 space-y-6">
          <div className="bg-white border border-neutral-200/90 p-6 rounded-2xl shadow-2xs">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
              <h3 className="text-sm font-extrabold text-neutral-900">
                Related Coverage
              </h3>
            </div>
            <div className="space-y-4">
              {relatedArticles.length > 0 ? (
                relatedArticles.map((rel) => (
                  <div key={rel.id} className="border-b border-neutral-100 pb-3 last:border-b-0">
                    <Link href={`/news/${rel.slug}`}>
                      <h4 className="text-sm font-bold text-neutral-900 hover:text-[#800974] transition leading-snug">
                        {rel.title}
                      </h4>
                    </Link>
                    <p className="text-xs text-neutral-500 line-clamp-2 mt-1">{rel.summary}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-neutral-400 italic py-2">More stories in this section coming soon.</p>
              )}
            </div>
          </div>

          {/* Newsletter Box */}
          <div className="rounded-2xl bg-neutral-900 text-white p-6 shadow-sm space-y-3">
            <h4 className="text-sm font-bold">Business Desk Global Intelligence</h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Join thousands of investors and executives receiving our daily global market briefing.
            </p>
            <Link
              href="/subscribe"
              className="inline-flex items-center justify-between w-full px-4 py-2.5 bg-[#800974] hover:bg-[#860092] text-white text-xs font-bold rounded-lg transition"
            >
              <span>Subscribe Free</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
