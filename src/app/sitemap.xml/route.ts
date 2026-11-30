import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://businessdesk.global';
  let articles: any[] = [];
  let categories: any[] = [];

  try {
    const [fetchedArticles, fetchedCategories] = await Promise.all([
      prisma.article.findMany({
        where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
        select: { slug: true, updatedAt: true },
        orderBy: { publishedAt: 'desc' },
        take: 1000,
      }),
      prisma.category.findMany({
        select: { slug: true, updatedAt: true },
      }),
    ]);
    articles = fetchedArticles;
    categories = fetchedCategories;
  } catch (error) {
    console.warn('Sitemap query during build skipped:', error);
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
    <changefreq>always</changefreq>
    <priority>1.0</priority>
  </url>
  ${categories
    .map(
      (c) => `
  <url>
    <loc>${baseUrl}/category/${c.slug}</loc>
    <lastmod>${c.updatedAt.toISOString()}</lastmod>
    <changefreq>hourly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join('')}
  ${articles
    .map(
      (a) => `
  <url>
    <loc>${baseUrl}/news/${a.slug}</loc>
    <lastmod>${a.updatedAt.toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>`
    )
    .join('')}
</urlset>`;

  return new Response(sitemapXml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}

