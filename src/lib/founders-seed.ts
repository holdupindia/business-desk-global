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
  {
    recordId: 'REC-002',
    slug: 'arjun-mehta',
    name: 'Arjun Mehta',
    role: 'Co-Founder',
    company: 'Atelier North',
    industry: 'Design & Manufacturing',
    stage: 'Growth Stage',
    location: 'India',
    portrait: '/images/founders/arjun-mehta.jpg',
    imgPosition: 'object-[75%_20%]',
    quote: 'The hardest decisions happen long before',
    quoteHighlight: 'anyone is watching.',
    descriptor:
      'Scaling a design-led manufacturing studio from a two-person workshop.',
    bio: 'Arjun Mehta is the co-founder of Atelier North, a design-led manufacturing studio built from a two-person workshop into an international production house.',
    themes: [
      'Craftsmanship',
      'Supply Chain Discipline',
      'Sustainable Growth',
    ],
    milestones: JSON.stringify([
      {
        year: '2021',
        event: 'Started Atelier North in a small two-person workshop.',
      },
      {
        year: '2023',
        event: 'Expanded into custom architectural hardware and export.',
      },
      {
        year: '2025',
        event: 'Established zero-waste precision manufacturing lines.',
      },
    ]),
    writtenProfile: JSON.stringify([
      'Scaling a physical product business requires patience that rarely fits into quarterly narratives. Every tooling decision and supplier relationship compounds over years.',
      'Arjun’s journey reflects a deliberate choice to prioritize unit economics and craft over rapid, fragile expansion.',
    ]),
    featuredInHero: true,
    featuredInClub: true,
    published: true,
    sortOrder: 2,
  },
  {
    recordId: 'REC-003',
    slug: 'rhea-sen',
    name: 'Rhea Sen',
    role: 'Founder',
    company: 'Kora Labs',
    industry: 'Technology & AI',
    stage: 'Early Stage',
    location: 'India',
    portrait: '/images/founders/rhea-sen.jpg',
    imgPosition: 'object-[75%_20%]',
    quote: 'Clarity is built in quiet rooms,',
    quoteHighlight: 'not on loud stages.',
    descriptor:
      'Navigating early product pivots, capital discipline, and quiet leadership.',
    bio: 'Rhea Sen is the founder of Kora Labs, an applied AI research and product company focused on workflow reliability for small enterprises.',
    themes: JSON.stringify([
      'Product Focus',
      'Capital Discipline',
      'Quiet Leadership',
    ]),
    milestones: JSON.stringify([
      {
        year: '2022',
        event: 'Founded Kora Labs after leaving enterprise consulting.',
      },
      {
        year: '2024',
        event:
          'Pivoted the core platform based on early customer retention data.',
      },
      {
        year: '2026',
        event: 'Reached profitability across core enterprise deployments.',
      },
    ]),
    writtenProfile: JSON.stringify([
      'Early product pivots are often framed as sudden breakthroughs, when in reality they are the result of months of uncomfortable customer conversations.',
      'Rhea’s work at Kora Labs demonstrates how disciplined listening can turn an uncertain prototype into a durable software business.',
    ]),
    featuredInHero: true,
    featuredInClub: true,
    published: true,
    sortOrder: 3,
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
