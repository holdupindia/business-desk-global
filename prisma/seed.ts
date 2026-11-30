import { PrismaClient, Role, ArticleStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Business Desk Global Content & Structure ---');

  // 1. Site Settings
  await prisma.siteSetting.upsert({
    where: { key: 'publicationName' },
    update: { value: 'Business Desk Global' },
    create: { key: 'publicationName', value: 'Business Desk Global' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'tagline' },
    update: { value: 'Global Business News, Markets & Insights' },
    create: { key: 'tagline', value: 'Global Business News, Markets & Insights' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'defaultEdition' },
    update: { value: 'Global Edition' },
    create: { key: 'defaultEdition', value: 'Global Edition' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'primaryColor' },
    update: { value: '#70007A' }, // Deep Purple / Plum from screenshot
    create: { key: 'primaryColor', value: '#70007A' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'accentColor' },
    update: { value: '#0f172a' },
    create: { key: 'accentColor', value: '#0f172a' },
  });

  // 2. Users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Holdup@2020', salt);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'holdupindia@gmail.com' },
    update: {
      name: 'Super Admin',
      passwordHash,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
    create: {
      email: 'holdupindia@gmail.com',
      name: 'Super Admin',
      passwordHash,
      role: Role.SUPER_ADMIN,
      bio: 'Administrator at Business Desk Global.',
      isActive: true,
    },
  });
  });

  // 3. Categories from screenshots:
  // Home, Markets, Business, Economy, Technology, Leadership, Startups, Industry, Opinion, Video
  const categoriesData = [
    { name: 'Markets', slug: 'markets', description: 'Global financial markets, stocks, bonds, currencies and commodities', orderIndex: 1 },
    { name: 'Business', slug: 'business', description: 'Corporate strategies, mergers, acquisitions and enterprise developments', orderIndex: 2 },
    { name: 'Economy', slug: 'economy', description: 'Macroeconomic trends, monetary policy, inflation and central banks', orderIndex: 3 },
    { name: 'Technology', slug: 'technology', description: 'AI advancements, semiconductor supply chains, software and enterprise tech', orderIndex: 4 },
    { name: 'Leadership', slug: 'leadership', description: 'Executive insights, board decisions, workplace dynamics and C-suite strategy', orderIndex: 5 },
    { name: 'Startups', slug: 'startups', description: 'Venture capital, seed rounds, unicorns and disruptive tech business models', orderIndex: 6 },
    { name: 'Industry', slug: 'industry', description: 'Automotive, aerospace, manufacturing, real estate and infrastructure', orderIndex: 7 },
    { name: 'Opinion', slug: 'opinion', description: 'Editorial columns, economic commentary and Wall Street perspectives', orderIndex: 8 },
    { name: 'Energy', slug: 'energy', description: 'Renewable power, oil & gas, green transition and clean tech', orderIndex: 9 },
    { name: 'Sustainability', slug: 'sustainability', description: 'ESG investing, climate initiatives and corporate green mandates', orderIndex: 10 },
  ];

  for (const cat of categoriesData) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, orderIndex: cat.orderIndex, isNavVisible: true },
      create: { name: cat.name, slug: cat.slug, description: cat.description, orderIndex: cat.orderIndex, isNavVisible: true },
    });
  }

  // 4. Global Regions / Hubs
  const regionsData = [
    { name: 'North America', slug: 'north-america', orderIndex: 1 },
    { name: 'Europe', slug: 'europe', orderIndex: 2 },
    { name: 'Asia-Pacific', slug: 'asia-pacific', orderIndex: 3 },
    { name: 'Emerging Markets', slug: 'emerging-markets', orderIndex: 4 },
  ];

  for (const reg of regionsData) {
    await prisma.region.upsert({
      where: { slug: reg.slug },
      update: { name: reg.name, orderIndex: reg.orderIndex, isActive: true },
      create: { name: reg.name, slug: reg.slug, orderIndex: reg.orderIndex, isActive: true },
    });
  }

  const marketsCat = await prisma.category.findUnique({ where: { slug: 'markets' } });
  const techCat = await prisma.category.findUnique({ where: { slug: 'technology' } });
  const econCat = await prisma.category.findUnique({ where: { slug: 'economy' } });
  const industryCat = await prisma.category.findUnique({ where: { slug: 'industry' } });
  const energyCat = await prisma.category.findUnique({ where: { slug: 'energy' } });
  const businessCat = await prisma.category.findUnique({ where: { slug: 'business' } });
  const sustainCat = await prisma.category.findUnique({ where: { slug: 'sustainability' } });
  const leaderCat = await prisma.category.findUnique({ where: { slug: 'leadership' } });
  const globalRegion = await prisma.region.findUnique({ where: { slug: 'north-america' } });

  // 5. Articles exactly as shown in screenshot:
  // - Lead Story: "Global Markets Rally on Strong US Jobs Data"
  // - Top right 1: "AI Investment Surges as Global Firms Double Down on Innovation"
  // - Top right 2: "Global Trade Outlook Improves, IMF Raises Growth Forecast"
  // - Top right 3: "Sustainability Moves from Buzzword to Business Priority"
  // - Top Stories 1: "Oil Prices Edge Higher Amid Supply Concerns"
  // - Top Stories 2: "Apple Expands India Operations with New Manufacturing Push"
  // - Top Stories 3: "Global Investors Bet Big on Clean Energy"
  // - Top Stories 4: "Why Resilient Leadership Matters in a Volatile World"

  const articlesData = [
    {
      title: 'Global Markets Rally on Strong US Jobs Data',
      slug: 'global-markets-rally-on-strong-us-jobs-data',
      subtitle: 'Equities climb across major markets as fresh jobs data boosts confidence in the global economy.',
      summary: 'Equities climb across major markets as fresh jobs data boosts confidence in the global economy. Investors welcomed the stronger-than-expected payroll expansion alongside steady wage growth, signaling resilient domestic consumption while maintaining expectations for balanced central bank policy actions over the coming quarters.',
      contentHtml: '<p>Major stock indices across New York, London, Tokyo, and Frankfurt saw strong upward momentum today following the release of comprehensive labor data showing resilient economic fundamentals.</p><p>Treasury yields stabilized as traders recalibrated rate expectations, while cyclical sectors led the broad-market surge. Institutional volume remained elevated through the closing bell.</p>',
      categoryId: marketsCat!.id,
      regionId: globalRegion?.id,
      featuredImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      imageCaption: 'Wall Street exchange floor and financial district trading desk',
      imageCredit: 'Reuters / Financial News',
      isLeadStory: true,
      isBreaking: true,
      isFeatured: true,
      viewCount: 15420,
      readTime: '5 min read',
    },
    {
      title: 'AI Investment Surges as Global Firms Double Down on Innovation',
      slug: 'ai-investment-surges-as-global-firms-double-down-on-innovation',
      subtitle: 'Enterprise spending accelerates in custom generative foundation models and dedicated computing infrastructure.',
      summary: 'Enterprise spending accelerates in custom generative foundation models and dedicated computing infrastructure. Corporate capital expenditure guidance indicates record-breaking investment through the next fiscal year.',
      contentHtml: '<p>Global technology leaders and traditional conglomerates alike are channeling billions into next-generation artificial intelligence hardware and proprietary training clusters.</p>',
      categoryId: techCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Semiconductor microprocessor with glowing digital AI connections',
      imageCredit: 'Getty Images',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: true,
      viewCount: 9320,
      readTime: '4 min read',
    },
    {
      title: 'Global Trade Outlook Improves, IMF Raises Growth Forecast',
      slug: 'global-trade-outlook-improves-imf-raises-growth-forecast',
      subtitle: 'Easing shipping congestion and recovering manufacturing demand bolster international supply chains.',
      summary: 'Easing shipping congestion and recovering manufacturing demand bolster international supply chains, prompting multilateral agencies to upgrade global growth forecasts.',
      contentHtml: '<p>The International Monetary Fund pointed to resilient trade flows across Southeast Asia and the Americas as key catalysts behind the upwardly revised economic projections.</p>',
      categoryId: econCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Cargo container ship docking at deepwater industrial port terminal',
      imageCredit: 'Bloomberg',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: true,
      viewCount: 8140,
      readTime: '5 min read',
    },
    {
      title: 'Sustainability Moves from Buzzword to Business Priority',
      slug: 'sustainability-moves-from-buzzword-to-business-priority',
      subtitle: 'CFOs tie capital allocation directly to measurable decarbonization benchmarks.',
      summary: 'CFOs tie capital allocation directly to measurable decarbonization benchmarks as regulatory standards tighten worldwide.',
      contentHtml: '<p>Global enterprises are realigning operational strategies to satisfy investor mandates regarding environmental disclosures and net-zero targets.</p>',
      categoryId: industryCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Lush green agricultural leaves representing eco-friendly bioeconomy',
      imageCredit: 'Unsplash',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: true,
      viewCount: 6410,
      readTime: '4 min read',
    },
    {
      title: 'Oil Prices Edge Higher Amid Supply Concerns',
      slug: 'oil-prices-edge-higher-amid-supply-concerns',
      subtitle: 'Crude benchmarks climb as tight production quotas meet sustained international demand.',
      summary: 'Crude benchmarks climb as tight production quotas meet sustained international demand across transportation and industrial sectors.',
      contentHtml: '<p>Brent and WTI crude posted consecutive daily gains as inventory drawdowns tightened spot market fundamentals.</p>',
      categoryId: energyCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Oil pump jack drilling rig silhouette during golden sunset',
      imageCredit: 'Associated Press',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: false,
      viewCount: 7200,
      readTime: '3 min read',
    },
    {
      title: 'Apple Expands India Operations with New Manufacturing Push',
      slug: 'apple-expands-india-operations-with-new-manufacturing-push',
      subtitle: 'Tech giant deepens supply chain diversification by ramping up assembly lines and component ecosystems.',
      summary: 'Tech giant deepens supply chain diversification by ramping up assembly lines and local component manufacturing ecosystems.',
      contentHtml: '<p>Apple continues its long-term strategic expansion across South Asia, unlocking significant regional employment and manufacturing capacity.</p>',
      categoryId: businessCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Glass facade of flagship Apple retail and corporate headquarters',
      imageCredit: 'Financial Times',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: false,
      viewCount: 12400,
      readTime: '4 min read',
    },
    {
      title: 'Global Investors Bet Big on Clean Energy',
      slug: 'global-investors-bet-big-on-clean-energy',
      subtitle: 'Sovereign wealth funds and private equity pour tens of billions into utility-scale solar and offshore wind.',
      summary: 'Sovereign wealth funds and private equity pour tens of billions into utility-scale solar and offshore wind generation.',
      contentHtml: '<p>Renewable power infrastructure has emerged as an asset class offering both inflation resilience and guaranteed long-term power purchase agreements.</p>',
      categoryId: sustainCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Wind turbine blades generating clean energy across rolling green hills',
      imageCredit: 'Reuters',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: false,
      viewCount: 5890,
      readTime: '4 min read',
    },
    {
      title: 'Why Resilient Leadership Matters in a Volatile World',
      slug: 'why-resilient-leadership-matters-in-a-volatile-world',
      subtitle: 'Modern chief executives navigate geopolitical volatility, rapid workforce transformation, and macroeconomic headwinds.',
      summary: 'Modern chief executives navigate geopolitical volatility, rapid workforce transformation, and macroeconomic headwinds through agile governance.',
      contentHtml: '<p>Effective executive leadership today demands transparent communication, decentralized decision-making, and proactive scenario forecasting.</p>',
      categoryId: leaderCat!.id,
      featuredImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
      imageCaption: 'Business executives conversing in corporate conference boardroom',
      imageCredit: 'Harvard Business Review',
      isLeadStory: false,
      isBreaking: false,
      isFeatured: false,
      viewCount: 4520,
      readTime: '5 min read',
    },
  ];

  for (const art of articlesData) {
    await prisma.article.upsert({
      where: { slug: art.slug },
      update: {
        title: art.title,
        subtitle: art.subtitle,
        summary: art.summary,
        contentHtml: art.contentHtml,
        categoryId: art.categoryId,
        regionId: art.regionId,
        featuredImage: art.featuredImage,
        imageCaption: art.imageCaption,
        imageCredit: art.imageCredit,
        status: ArticleStatus.PUBLISHED,
        isLeadStory: art.isLeadStory,
        isBreaking: art.isBreaking,
        isFeatured: art.isFeatured,
        publishedAt: new Date(),
        viewCount: art.viewCount,
      },
      create: {
        title: art.title,
        slug: art.slug,
        subtitle: art.subtitle,
        summary: art.summary,
        contentHtml: art.contentHtml,
        categoryId: art.categoryId,
        regionId: art.regionId,
        authorId: superAdmin.id,
        featuredImage: art.featuredImage,
        imageCaption: art.imageCaption,
        imageCredit: art.imageCredit,
        status: ArticleStatus.PUBLISHED,
        isLeadStory: art.isLeadStory,
        isBreaking: art.isBreaking,
        isFeatured: art.isFeatured,
        publishedAt: new Date(),
        viewCount: art.viewCount,
      },
    });
  }

  console.log('--- Seeding Completed Successfully! ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
