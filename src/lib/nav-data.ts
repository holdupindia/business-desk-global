import prisma from './prisma';
import { cache } from 'react';

export const getNavData = cache(async function getNavData() {
  try {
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
  } catch (error) {
    console.warn('Database query during build skipped:', error);
    return {
      categories: [
        { id: '1', name: 'Markets', slug: 'markets' },
        { id: '2', name: 'Business', slug: 'business' },
        { id: '3', name: 'Economy', slug: 'economy' },
        { id: '4', name: 'Technology', slug: 'technology' },
        { id: '5', name: 'Leadership', slug: 'leadership' },
        { id: '6', name: 'Startups', slug: 'startups' },
        { id: '7', name: 'Industry', slug: 'industry' },
        { id: '8', name: 'Opinion', slug: 'opinion' },
      ],
      regions: [],
      breakingArticle: null,
    };
  }
});

