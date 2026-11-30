import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSiteSettings } from '@/lib/site-config';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const settings = await getSiteSettings();
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

  let articles: Array<{
    slug: string;
    title: string;
    publishedAt: Date | null;
    updatedAt: Date;
    tags: string | null;
  }> = [];

  try {
    articles = await prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        publishedAt: { gte: twoDaysAgo, lte: new Date() },
      },
      orderBy: { publishedAt: 'desc' },
      take: 1000,
      select: {
        slug: true,
        title: true,
        publishedAt: true,
        updatedAt: true,
        tags: true,
      },
    });
  } catch {
    articles = [];
  }

  const urlsXml = articles
    .map((article) => {
      const pubDate = (article.publishedAt || article.updatedAt).toISOString();
      const keywordsTag = article.tags
        ? `<news:keywords>${escapeXml(article.tags)}</news:keywords>`
        : '';
      return `  <url>
    <loc>${escapeXml(`${baseUrl}/news/${article.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(settings.publicationName)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>
      ${keywordsTag}
    </news:news>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlsXml}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
