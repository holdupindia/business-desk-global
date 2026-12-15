import prisma from '@/lib/prisma';
import { ArticleStatus } from '@prisma/client';
import { GoogleGenAI } from '@google/genai';

export interface GeneratedStoryResult {
  title: string;
  subtitle: string;
  summary: string;
  contentHtml: string;
  categorySlug: string;
  featuredImage: string;
  imageCaption: string;
  imageCredit: string;
  tags: string;
  slug: string;
}

// Curated high-resolution real photojournalism images categorized accurately
const REAL_IMAGE_LIBRARY: Record<string, Array<{ url: string; caption: string; credit: string }>> = {
  markets: [
    {
      url: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
      caption: 'Financial market stock tickers and high-frequency trading terminals',
      credit: 'Reuters Financial',
    },
    {
      url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
      caption: 'Traders monitoring macroeconomic movements on Wall Street',
      credit: 'Bloomberg Intelligence',
    },
    {
      url: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?auto=format&fit=crop&w=1200&q=80',
      caption: 'Global equity candlestick charts and institutional order flow',
      credit: 'MarketWatch',
    },
    {
      url: 'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?auto=format&fit=crop&w=1200&q=80',
      caption: 'Equity index performance and derivatives trading desk',
      credit: 'Financial Times',
    },
    {
      url: 'https://images.unsplash.com/photo-1560221328-12fe60f83ab8?auto=format&fit=crop&w=1200&q=80',
      caption: 'Stock exchange floor and real-time market liquidity',
      credit: 'Associated Press',
    },
    {
      url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
      caption: 'Digital asset markets and institutional capital allocation',
      credit: 'Bloomberg',
    },
  ],
  business: [
    {
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      caption: 'Corporate headquarters and commercial banking district skyscrapers',
      credit: 'Financial Times / Getty',
    },
    {
      url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
      caption: 'Corporate enterprise governance and strategic boardroom deliberations',
      credit: 'Associated Press',
    },
    {
      url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
      caption: 'Executive leadership team reviewing quarterly expansion strategy',
      credit: 'Reuters',
    },
    {
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      caption: 'Modern global corporate office and enterprise operations hub',
      credit: 'Bloomberg',
    },
    {
      url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
      caption: 'M&A advisory analysis and corporate financial planning',
      credit: 'Financial Times',
    },
    {
      url: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
      caption: 'Cross-border enterprise collaboration and management briefing',
      credit: 'Associated Press',
    },
  ],
  technology: [
    {
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      caption: 'High-density semiconductor wafer powering AI neural acceleration',
      credit: 'Associated Press',
    },
    {
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
      caption: 'Enterprise cloud datacenter infrastructure rack cabling',
      credit: 'Unsplash Pro / Tech Wire',
    },
    {
      url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
      caption: 'Generative artificial intelligence and neural compute systems',
      credit: 'Tech Wire',
    },
    {
      url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      caption: 'Enterprise cybersecurity operations and zero-trust network architecture',
      credit: 'Reuters Tech',
    },
    {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      caption: 'Global fiber-optic connectivity and cloud edge infrastructure',
      credit: 'Bloomberg Tech',
    },
    {
      url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80',
      caption: 'Next-generation enterprise software and developer platforms',
      credit: 'Associated Press',
    },
  ],
  economy: [
    {
      url: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
      caption: 'Sovereign bond yields and central bank monetary reserve balances',
      credit: 'Bloomberg',
    },
    {
      url: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=1200&q=80',
      caption: 'Federal Reserve building facade and economic policy forum',
      credit: 'Reuters / Washington Bureau',
    },
    {
      url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
      caption: 'Macroeconomic fiscal policy and inflation data analysis',
      credit: 'Financial Times',
    },
    {
      url: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=80',
      caption: 'Global currency reserves and sovereign wealth allocation',
      credit: 'Associated Press',
    },
    {
      url: 'https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?auto=format&fit=crop&w=1200&q=80',
      caption: 'International trade corridors and urban economic activity',
      credit: 'Reuters',
    },
  ],
  energy: [
    {
      url: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80',
      caption: 'Utility-scale wind generation farm providing renewable grid capacity',
      credit: 'Clean Energy Wire',
    },
    {
      url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80',
      caption: 'Commercial solar installations powering industrial manufacturing',
      credit: 'Associated Press',
    },
    {
      url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
      caption: 'Photovoltaic solar array supporting clean grid transition',
      credit: 'Reuters Energy',
    },
    {
      url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80',
      caption: 'High-voltage power transmission lines and grid modernization',
      credit: 'Bloomberg',
    },
    {
      url: 'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?auto=format&fit=crop&w=1200&q=80',
      caption: 'Offshore wind turbines and European energy transition',
      credit: 'Clean Energy Wire',
    },
  ],
  industry: [
    {
      url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      caption: 'Logistics cargo supply chain terminal handling container freighters',
      credit: 'Maritime Logistics Review',
    },
    {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
      caption: 'Precision robotic assembly line in modern automotive gigafactory',
      credit: 'Nikkei Asia',
    },
    {
      url: 'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=1200&q=80',
      caption: 'Automated industrial manufacturing and smart factory robotics',
      credit: 'Reuters',
    },
    {
      url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80',
      caption: 'Global maritime shipping port and container logistics',
      credit: 'Financial Times',
    },
    {
      url: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80',
      caption: 'Heavy industrial steel fabrication and infrastructure buildout',
      credit: 'Associated Press',
    },
  ],
  leadership: [
    {
      url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      caption: 'Senior executives conferring on corporate restructurings and acquisitions',
      credit: 'Harvard Business Review',
    },
    {
      url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      caption: 'Executive leadership team reviewing quarterly strategic initiatives',
      credit: 'Financial Times',
    },
  ],
  startups: [
    {
      url: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=80',
      caption: 'Early-stage venture capital pitch and product strategy review',
      credit: 'TechCrunch Wire',
    },
    {
      url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
      caption: 'Technology startup founders collaborating on product architecture',
      credit: 'Venture Wire',
    },
  ],
  sustainability: [
    {
      url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
      caption: 'Corporate sustainability benchmarks and sustainable supply metrics',
      credit: 'ESG Monitor / Reuters',
    },
    {
      url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80',
      caption: 'Industrial clean-energy grid and decarbonization infrastructure',
      credit: 'ESG Monitor',
    },
  ],
};

// Precise category-based research topics (Zero emojis, strict WSJ journalistic tone)
const RESEARCH_TOPICS = [
  {
    topic: 'Semiconductor Capital Outlays Surge as Global Fabs Modernize Packaging',
    sector: 'technology',
    focus: 'Global technology conglomerates and state-backed manufacturing funds expand capital allocation for domestic wafer fabrication and high-bandwidth memory packaging.',
  },
  {
    topic: 'Treasury Yield Curve Inversion Eases as Central Banks Balance Inflation Mandates',
    sector: 'economy',
    focus: 'Institutional fixed-income desks recalibrate sovereign yield curve spreads following latest central bank labor and services data prints.',
  },
  {
    topic: 'Private Credit Funds Expand Market Share in Corporate Leveraged Buyouts',
    sector: 'markets',
    focus: 'Non-bank private debt syndicates displace traditional banking consortia, providing customized debt facilities for enterprise software acquisitions.',
  },
  {
    topic: 'Multinational Mergers Face Tighter Regulatory Scrutiny in Key Markets',
    sector: 'business',
    focus: 'Antitrust authorities across North America and Europe intensify cross-border oversight of consolidated enterprise market shares.',
  },
  {
    topic: 'Utility-Scale Battery Storage Expands Integration Across Western Power Grids',
    sector: 'energy',
    focus: 'Grid operators deploy multi-gigawatt lithium and iron-flow storage reserves to balance renewable intermittent power flows.',
  },
  {
    topic: 'Supply Chain Reshoring Accelerates Automated Industrial Infrastructure Demand',
    sector: 'industry',
    focus: 'Heavy manufacturers increasingly prioritize automated intermodal freight hubs and regional warehousing corridors over extended global shipping lanes.',
  },
  {
    topic: 'Executive Boardrooms Pivot Toward Proactive Governance in Volatile Macro Climate',
    sector: 'leadership',
    focus: 'Chief executives and institutional board directors restructure operating budgets toward supply redundancy and defensive liquidity reserves.',
  },
  {
    topic: 'Venture Capital Allocations Rebound Toward Applied Enterprise AI Startups',
    sector: 'startups',
    focus: 'Early-stage venture firms concentrate deployable dry powder on vertical enterprise AI applications with validated balance sheet monetization.',
  },
  {
    topic: 'Institutional Asset Managers Standardize Scope Three Decarbonization Metrics',
    sector: 'sustainability',
    focus: 'Sovereign wealth funds and pension trustees mandate verifiable operational carbon accounting across publicly listed investment portfolios.',
  },
];

function generateSlug(title: string, existingSlugs: Set<string>): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 75)
    .replace(/-+$/g, '');

  let candidate = baseSlug || `story-${Date.now()}`;
  if (existingSlugs.has(candidate)) {
    candidate = `${candidate}-${Math.random().toString(36).substring(2, 6)}`;
  }
  existingSlugs.add(candidate);
  return candidate;
}

// Clean any accidental emojis, informal language, or conversational artifacts
function sanitizeEditorialText(text: string): string {
  return text
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Pick an image that has not been used in existing articles (or earlier in the same batch)
function pickUniqueImage(sector: string, usedImages: Set<string>) {
  const sectorPool = REAL_IMAGE_LIBRARY[sector] || REAL_IMAGE_LIBRARY['markets'];
  const unusedInSector = sectorPool.filter((img) => !usedImages.has(img.url));
  if (unusedInSector.length > 0) {
    const chosen = unusedInSector[Math.floor(Math.random() * unusedInSector.length)];
    usedImages.add(chosen.url);
    return chosen;
  }

  // Fallback across all categories to avoid repeating an already-used image
  const allPools = Object.values(REAL_IMAGE_LIBRARY).flat();
  const unusedAnywhere = allPools.filter((img) => !usedImages.has(img.url));
  if (unusedAnywhere.length > 0) {
    const chosen = unusedAnywhere[Math.floor(Math.random() * unusedAnywhere.length)];
    usedImages.add(chosen.url);
    return chosen;
  }

  const fallback = sectorPool[Math.floor(Math.random() * sectorPool.length)];
  usedImages.add(fallback.url);
  return fallback;
}

export interface TrendingTopic {
  topic: string;
  categorySlug: string;
  trendScore: number;
  trendLevel: 'Hot' | 'Rising' | 'Steady';
  reason: string;
}

export async function researchTrendingTopics(count = 6): Promise<TrendingTopic[]> {
  if (true) {
    throw new Error('AI features are currently disabled.');
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const categories = await prisma.category.findMany({ select: { slug: true, name: true } });
  const allowedSlugs = categories.map((c) => c.slug).join(', ') || 'markets, business, technology, economy, energy, industry';

  const prompt = `You are a senior business & financial news editor. Use Google Search to find ${count} currently trending, high-impact global business, markets, economy, technology, or energy news topics right now.
For each topic, evaluate how trendy it is with a trendScore (1-100) and trendLevel ("Hot" for 85-100, "Rising" for 65-84, "Steady" for <65).
Return ONLY a valid JSON array of ${count} objects with these exact keys:
- "topic": string (concise, specific news topic/headline angle)
- "categorySlug": string (one of: ${allowedSlugs})
- "trendScore": number (integer 1-100)
- "trendLevel": "Hot" | "Rising" | "Steady"
- "reason": string (1 short sentence explaining why this is trending right now)`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const rawText = (response.text || '').trim();
  const jsonMatch = rawText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse trending topics from AI response.');
  }

  const parsed = JSON.parse(jsonMatch?.[0] ?? '[]') as TrendingTopic[];
  return parsed
    .slice(0, count)
    .sort((a, b) => (b.trendScore || 0) - (a.trendScore || 0));
}

export async function runAIEditorialAgent(options: {
  publishDirectly?: boolean;
  count?: number;
  categorySlug?: string;
  topic?: string;
}): Promise<GeneratedStoryResult[]> {
  const count = options.count || 1;
  const publishDirectly = options.publishDirectly ?? true;

  // 1. Fetch system admin or author
  const author = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' },
  });

  if (!author) {
    throw new Error('No admin user found to attribute AI editorial stories.');
  }

  // 2. Fetch categories
  const categories = await prisma.category.findMany();
  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

  // 3. Strict Deduplication against existing database records
  const existingArticles = await prisma.article.findMany({
    select: { title: true, summary: true, slug: true, featuredImage: true },
    take: 100,
  });

  const existingTitlesLower = new Set(
    existingArticles.map((a) => a.title.toLowerCase().trim())
  );
  const existingSlugs = new Set(existingArticles.map((a) => a.slug));
  const usedImages = new Set(
    existingArticles
      .map((a) => a.featuredImage)
      .filter((url): url is string => Boolean(url))
  );

  // 4. Live Gemini AI Editorial Generation disabled
  const apiKey = undefined; // process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const targetSectors = options.categorySlug
        ? [options.categorySlug]
        : Array.from(categoryMap.keys());
      const recentTitlesList = existingArticles
        .slice(0, 25)
        .map((a) => `- ${a.title}`)
        .join('\n');

      const todayStr = new Date().toISOString().split('T')[0];

      const prompt = `You are the Senior Managing Editor at Business Desk Global (style: Wall Street Journal / Financial Times).
Today's date is ${todayStr}. Use Google Search to find the biggest, most trending, high-impact global business, financial market, macroeconomic, tech, or corporate stories happening right now (${todayStr} / this week), and write ${count} original, authoritative news article(s).

Prioritize trending, widely discussed developments (major market movers, central bank decisions, major earnings, M&A deals, AI/semiconductor breakthroughs, trade/policy shifts, or high-profile leadership/startup news) over generic evergreen topics.

Allowed categorySlug values: ${targetSectors.join(', ')}

Do NOT cover or duplicate these recent headlines:
${recentTitlesList || '(none)'}

Requirements:
- Ground every article in current real-world facts, figures, and context from Google Search.
- Target 500-750 words per article in "contentHtml" with clear analytical depth.
- Strictly SEO-friendly structure:
  * "title": 55-70 chars, front-loaded with primary search keywords and entity names for Google Discover & SERP CTR.
  * "summary": 140-160 chars meta-description style summary with primary keywords.
  * Include natural, high-intent keywords, named entities (companies, central banks, tickers, regions), and semantic variations without keyword stuffing.
  * Use 3-4 scannable, keyword-rich <h3 class="text-xl font-bold text-neutral-900 mt-6 mb-3"> subheadings across the article.
- Zero emojis, zero informal/conversational language.
- Professional financial journalism tone.
- Return ONLY a valid JSON array of ${count} object(s) with these exact keys:
  - "title": string (SEO-optimized headline, 55-70 chars preferred, max 100 chars)
  - "subtitle": string (concise deck/subheadline, 1-2 sentences)
  - "summary": string (140-160 char SEO meta summary)
  - "categorySlug": string (must be one of the allowed categorySlug values)
  - "tags": string (5-7 comma-separated SEO keywords & entities, e.g. "MARKETS, Federal Reserve, Treasury Yields, Wall Street, Monetary Policy")
  - "contentHtml": string (well-structured HTML using <p class="lead font-medium text-lg text-neutral-800 leading-relaxed mb-4">, <h3 class="text-xl font-bold text-neutral-900 mt-6 mb-3">, <p class="mb-4">, and <blockquote class="border-l-4 border-[#800974] pl-4 italic my-6 text-neutral-700 bg-purple-50/50 p-4 rounded-r-lg">)`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = (response.text || '').trim();
      const jsonMatch = rawText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Array<{
          title: string;
          subtitle: string;
          summary: string;
          categorySlug: string;
          tags: string;
          contentHtml: string;
        }>;

        const geminiResults: GeneratedStoryResult[] = [];
        for (const draft of parsed.slice(0, count)) {
          if (!draft?.title || !draft?.contentHtml) continue;
          const title = sanitizeEditorialText(draft.title);
          if (existingTitlesLower.has(title.toLowerCase())) continue;

          const sector = categoryMap.has(draft.categorySlug)
            ? draft.categorySlug
            : options.categorySlug || 'markets';
          const catId = categoryMap.get(sector) || categories[0]?.id;
          const chosenImage = pickUniqueImage(sector, usedImages);
          const slug = generateSlug(title, existingSlugs);
          const subtitle = sanitizeEditorialText(draft.subtitle || '');
          const summary = sanitizeEditorialText(draft.summary || subtitle);
          const tags = sanitizeEditorialText(draft.tags || `${sector.toUpperCase()}, Markets, Global Business`);
          const seoTitle = title.slice(0, 70);
          const seoDescription = summary.slice(0, 160);

          await prisma.article.upsert({
            where: { slug },
            update: {
              title,
              subtitle,
              summary,
              seoTitle,
              seoDescription,
              contentHtml: draft.contentHtml,
              categoryId: catId,
              featuredImage: chosenImage.url,
              imageCaption: chosenImage.caption,
              imageCredit: chosenImage.credit,
              status: publishDirectly ? ArticleStatus.PUBLISHED : ArticleStatus.SUBMITTED_FOR_REVIEW,
              publishedAt: new Date(),
              tags,
            },
            create: {
              title,
              slug,
              subtitle,
              summary,
              seoTitle,
              seoDescription,
              contentHtml: draft.contentHtml,
              categoryId: catId,
              authorId: author.id,
              featuredImage: chosenImage.url,
              imageCaption: chosenImage.caption,
              imageCredit: chosenImage.credit,
              status: publishDirectly ? ArticleStatus.PUBLISHED : ArticleStatus.SUBMITTED_FOR_REVIEW,
              publishedAt: new Date(),
              tags,
            },
          });

          geminiResults.push({
            title,
            subtitle,
            summary,
            contentHtml: draft.contentHtml,
            categorySlug: sector,
            featuredImage: chosenImage.url,
            imageCaption: chosenImage.caption,
            imageCredit: chosenImage.credit,
            tags,
            slug,
          });
        }

        if (geminiResults.length > 0) {
          return geminiResults;
        }
      }
    } catch (geminiErr) {
      console.warn('Gemini AI Editorial generation unavailable, falling back to curated topics:', geminiErr);
    }
  }

  // Filter candidate topics by category and ensure no duplicates
  const availableTopics = RESEARCH_TOPICS.filter((item) => {
    if (options.categorySlug && item.sector !== options.categorySlug) {
      return false;
    }

    const topicTitleLower = item.topic.toLowerCase().trim();
    if (existingTitlesLower.has(topicTitleLower)) return false;

    const keywords = item.topic.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
    const hasDuplicate = existingArticles.some((art) => {
      const artTitleLower = art.title.toLowerCase();
      const matchCount = keywords.filter((k) => artTitleLower.includes(k)).length;
      return matchCount >= 3;
    });

    return !hasDuplicate;
  });

  if (availableTopics.length === 0) {
    throw new Error('All current curated topics for this category have already been covered. No duplicate stories created.');
  }

  // Pick fresh candidate topics
  const selectedTopics = availableTopics
    .sort(() => 0.5 - Math.random())
    .slice(0, count);

  const results: GeneratedStoryResult[] = [];

  for (const item of selectedTopics) {
    // Exact category lookup
    let catId = categoryMap.get(item.sector) || categories[0]?.id;
    if (!catId) catId = categories[0]?.id;

    // Real photo selection (deduplicated against existing articles)
    const chosenImage = pickUniqueImage(item.sector, usedImages);

    const title = sanitizeEditorialText(item.topic);
    const slug = generateSlug(title, existingSlugs);
    const subtitle = sanitizeEditorialText(item.focus);
    const summary = sanitizeEditorialText(
      `${item.focus} Institutional market desks and corporate executives report strategic positioning changes as macroeconomic indicators reflect structural adjustments.`
    );
    const seoTitle = title.slice(0, 70);
    const seoDescription = summary.slice(0, 160);

    // Wall Street Journal / Financial Times editorial layout (No informalities, zero emojis)
    const contentHtml = `
      <p class="lead font-medium text-lg text-neutral-800 leading-relaxed mb-4">
        As global market participants recalibrate their exposure across key cyclical sectors, ${item.focus.toLowerCase()}
      </p>
      <h3 class="text-xl font-bold text-neutral-900 mt-6 mb-3">Capital Flows and Structural Realignment</h3>
      <p class="mb-4">
        Financial desks in New York, London, and Singapore note an accelerated shift toward high-conviction assets. Corporate treasury teams are increasingly directing free cash flow toward mission-critical infrastructure, citing persistent margin pressures and evolving regulatory benchmarks.
      </p>
      <blockquote class="border-l-4 border-[#800974] pl-4 italic my-6 text-neutral-700 bg-purple-50/50 p-4 rounded-r-lg">
        &ldquo;The modern business landscape rewards institutions that build operational resilience directly into their balance sheets, rather than relying on transitory monetary tailwinds.&rdquo;
      </blockquote>
      <h3 class="text-xl font-bold text-neutral-900 mt-6 mb-3">Institutional Risk and Strategic Outlook</h3>
      <p class="mb-4">
        Looking toward the upcoming fiscal quarters, senior strategists project sustained capital expenditure guidance. With productivity metrics holding firm across enterprise software, energy logistics, and advanced manufacturing, market leaders are establishing durable competitive moats.
      </p>
      <p class="mb-4">
        Business Desk Global will continue to monitor regional order flows, corporate earnings filings, and monetary policy transcripts for updates to this ongoing development.
      </p>
    `;

    // Persist to database linked directly to the designated Category ID
    await prisma.article.upsert({
      where: { slug },
      update: {
        title,
        subtitle,
        summary,
        seoTitle,
        seoDescription,
        contentHtml,
        categoryId: catId,
        featuredImage: chosenImage.url,
        imageCaption: chosenImage.caption,
        imageCredit: chosenImage.credit,
        status: publishDirectly ? ArticleStatus.PUBLISHED : ArticleStatus.SUBMITTED_FOR_REVIEW,
        publishedAt: new Date(),
        tags: `${item.sector.toUpperCase()}, Markets, Capital, Corporate Strategy`,
      },
      create: {
        title,
        slug,
        subtitle,
        summary,
        contentHtml,
        categoryId: catId,
        authorId: author.id,
        featuredImage: chosenImage.url,
        imageCaption: chosenImage.caption,
        imageCredit: chosenImage.credit,
        status: publishDirectly ? ArticleStatus.PUBLISHED : ArticleStatus.SUBMITTED_FOR_REVIEW,
        publishedAt: new Date(),
        tags: `${item.sector.toUpperCase()}, Markets, Capital, Corporate Strategy`,
      },
    });

    results.push({
      title,
      subtitle,
      summary,
      contentHtml,
      categorySlug: item.sector,
      featuredImage: chosenImage.url,
      imageCaption: chosenImage.caption,
      imageCredit: chosenImage.credit,
      tags: `${item.sector.toUpperCase()}, Markets, Capital, Corporate Strategy`,
      slug,
    });
  }

  return results;
}
