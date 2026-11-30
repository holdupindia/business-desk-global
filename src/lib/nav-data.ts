import prisma from './prisma';
import { cache } from 'react';

export const getNavData = cache(async function getNavData() {
  const [categories, regions, breakingArticle] = await Promise.all([
    prisma.category.findMany({
      where: { isNavVisible: true },
      orderBy: { orderIndex: 'asc' },
      take: 12,
    }),
    prisma.region.findMany({
      where: { isActive: true },
      orderBy: { orderIndex: 'asc' },
    }),
    prisma.article.findFirst({
      where: {
        isBreaking: true,
        status: 'PUBLISHED',
        publishedAt: { lte: new Date() },
      },
      orderBy: { breakingPriority: 'desc' },
    }),
  ]);

  return { categories, regions, breakingArticle };
});

