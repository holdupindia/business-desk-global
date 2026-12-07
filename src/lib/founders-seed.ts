import prisma from '@/lib/prisma';

export const INITIAL_FOUNDERS = [
  {
    recordId: 'REC-001',
    slug: 'kumaresh-singha',
    name: 'Kumaresh Singha',
    role: 'Founder',
    company: 'Hold Up',
    industry: 'Media & Publishing',
    stage: 'Early Stage',
    location: 'India',
    portrait: '/images/founders/kumaresh-singha.jpg',
    imgPosition: 'object-center scale-90 translate-x-5',
    quote: 'Every breakthrough has a long chapter',
    quoteHighlight: 'no one talks about.',
    descriptor:
      'Building an independent editorial archive for entrepreneurial journeys.',
    bio: 'Kumaresh Singha is the founder of Hold Up, the presenting organisation behind THE FOUNDERS, an independent editorial platform and permanent archive documenting entrepreneurial journeys.',
    themes: JSON.stringify([
      'Editorial Independence',
      'Long-Term Institution Building',
      'Storytelling',
    ]),
    milestones: JSON.stringify([
      {
        year: '2024',
        event: 'Founded Hold Up as an independent media and production studio.',
      },
      {
        year: '2025',
        event: 'Launched The Business Desk to cover global business and markets.',
      },
      {
        year: '2026',
        event:
          'Established THE FOUNDERS as a permanent, searchable founder archive.',
      },
    ]),
    writtenProfile: JSON.stringify([
      'Most public narratives around entrepreneurship focus on the outcome: the valuation, the launch day, or the headline. Yet the real decisions that shape a company happen quietly, long before anyone is watching.',
      'Through Hold Up and THE FOUNDERS, Kumaresh set out to build a permanent record that treats founder journeys with documentary care rather than promotional hype.',
    ]),
    featuredInHero: true,
    featuredInClub: true,
    published: true,
    sortOrder: 1,
  },
].map((f) => ({
  ...f,
  themes: Array.isArray(f.themes) ? JSON.stringify(f.themes) : f.themes,
}));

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
