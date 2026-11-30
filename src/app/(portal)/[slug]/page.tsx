import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }>;
}

const STATIC_PAGES: Record<string, { title: string; subtitle: string; content: string }> = {
  about: {
    title: 'About Business Desk Global',
    subtitle: 'Independent, verified financial journalism and global market intelligence',
    content: `
      <p class="lead"><strong>Business Desk Global</strong> is a premier international news and market intelligence platform delivering real-time coverage across Wall Street, macroeconomic trends, central bank policies, technological innovation, and corporate leadership.</p>
      <h3>Our Mission & Values</h3>
      <p>We serve investors, enterprise leaders, analysts, and founders with rigorous, uncompromised business journalism. Our reporting emphasizes factual accuracy, market depth, and forward-looking economic context free from commercial or ideological bias.</p>
      <h3>Global Bureau Network</h3>
      <p>With correspondents across major financial capitals—New York, London, Singapore, Frankfurt, and Tokyo—Business Desk Global provides round-the-clock insights into the forces shaping global capital markets.</p>
    `,
  },
  'editorial-policy': {
    title: 'Editorial Standards & Code of Conduct',
    subtitle: 'Principles governing our newsroom operations and financial reporting',
    content: `
      <p class="lead">Business Desk Global adheres strictly to international journalistic codes of ethics and financial transparency standards.</p>
      <h3>1. Rigorous Fact Verification</h3>
      <p>Every data point, quote, earnings release, and regulatory filing is cross-verified with official documentation or multiple independent on-record sources prior to publication.</p>
      <h3>2. Financial Independence & Conflict of Interest</h3>
      <p>Our journalists are prohibited from trading equities or derivative instruments in sectors or companies they actively cover. All institutional affiliations and material sponsorships are transparently disclosed.</p>
      <h3>3. Attribution & AI Disclosures</h3>
      <p>All data analysis, third-party research, and AI-assisted data computations are properly credited with source methodology disclosures.</p>
    `,
  },
  'corrections-policy': {
    title: 'Corrections & Retractions Policy',
    subtitle: 'Our commitment to prompt transparency and accountability',
    content: `
      <p class="lead">While we uphold stringent editing protocols, any factual error identified post-publication is corrected immediately and transparently.</p>
      <h3>Correction Procedures</h3>
      <p>When an article is amended, a prominent <em>Correction Note</em> detailing the change, previous error, and timestamp is appended to the body of the article.</p>
      <p>To report an error or submit editorial feedback, contact our newsroom desk directly at: <strong>editorial@businessdesk.global</strong></p>
    `,
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Protecting reader privacy and digital data security',
    content: `
      <p class="lead">Business Desk Global maintains strict data protection standards across all our digital properties.</p>
      <h3>Data Collection & Usage</h3>
      <p>We collect standard anonymous analytics and session cookies to optimize navigation performance and tailor newsletter delivery. We do not sell or monetize personal subscriber information to third-party ad networks.</p>
      <h3>Enterprise Security</h3>
      <p>All user sessions, subscriber preferences, and payment integrations utilize industry-standard TLS encryption protocols.</p>
    `,
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Usage guidelines and intellectual property policies',
    content: `
      <p class="lead">All original market analyses, charts, text, and multimedia published by Business Desk Global are protected under international copyright law.</p>
      <h3>Syndication & Fair Use</h3>
      <p>Excerpts may be cited for commentary or academic review provided explicit attribution and active hyperlinks to the original canonical URL are maintained. Commercial syndication or bulk automated scraping without licensing agreements is strictly prohibited.</p>
    `,
  },
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = STATIC_PAGES[slug];
  if (!page) return { title: 'Page Not Found' };

  return {
    title: `${page.title} | Business Desk Global`,
    description: page.subtitle,
  };
}

export default async function StaticEditorialPolicyPage({ params }: Props) {
  const { slug } = await params;
  const page = STATIC_PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-12 shadow-2xs space-y-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 mt-2 font-medium">
          {page.subtitle}
        </p>
      </div>

      <div
        className="prose prose-neutral max-w-none text-neutral-800 leading-relaxed space-y-4 text-base"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </article>
  );
}
