import prisma from '@/lib/prisma';

export const INITIAL_FOUNDERS: Array<{
  recordId: string;
  slug: string;
  name: string;
  role: string;
  company: string;
  industry: string;
  stage: string;
  location: string;
  portrait: string;
  imgPosition: string;
  quote: string;
  quoteHighlight: string;
  descriptor: string;
  bio: string;
  themes: string;
  milestones: string;
  writtenProfile: string;
  featuredInHero: boolean;
  featuredInClub: boolean;
  published: boolean;
  sortOrder: number;
}> = [];

export async function ensureFoundersSeeded() {
  try {
    if (!prisma.founder) return;
    const count = await prisma.founder.count();
    if (count > 0) return;

    for (const founder of INITIAL_FOUNDERS) {
      await prisma.founder.upsert({
        where: { slug: founder.slug },
        update: {},
        create: founder,
      });
    }
  } catch {
    // Gracefully skip seeding if table is not yet migrated
  }
}
