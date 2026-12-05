import { NextResponse } from 'next/server';
import { runAIEditorialAgent, researchTrendingTopics } from '@/lib/ai-editorial-agent';
import { getSession, canPublish } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const session = await getSession();

    // Verify authentication
    if (!session || !canPublish(session.role)) {
      return NextResponse.json(
        { error: 'Unauthorized: Editorial or Publishing privileges required.' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));

    if (body.action === 'research') {
      const topicCount = typeof body.count === 'number' ? Math.min(Math.max(body.count, 3), 10) : 6;
      const topics = await researchTrendingTopics(topicCount);
      return NextResponse.json({ success: true, topics });
    }

    const publishDirectly = body.publishDirectly !== false; // defaults to true
    const selectedTopics = Array.isArray(body.selectedTopics) ? body.selectedTopics : null;

    if (selectedTopics && selectedTopics.length > 0) {
      const allStories = [];
      for (const item of selectedTopics.slice(0, 5)) {
        const stories = await runAIEditorialAgent({
          count: 1,
          publishDirectly,
          categorySlug: item.categorySlug,
          topic: item.topic,
        });
        allStories.push(...stories);
      }
      return NextResponse.json({
        success: true,
        message: `AI Editorial Agent successfully researched, drafted, and ${
          publishDirectly ? 'published live' : 'saved to review queue'
        } ${allStories.length} story(ies).`,
        stories: allStories,
      });
    }

    const count = typeof body.count === 'number' ? Math.min(Math.max(body.count, 1), 5) : 1;

    const generatedStories = await runAIEditorialAgent({
      count,
      publishDirectly,
    });

    return NextResponse.json({
      success: true,
      message: `AI Editorial Agent successfully researched, drafted, and ${
        publishDirectly ? 'published live' : 'saved to review queue'
      } ${generatedStories.length} story.`,
      stories: generatedStories,
    });
  } catch (error: any) {
    console.error('AI Editorial Agent Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to execute AI editorial workflow.' },
      { status: 500 }
    );
  }
}

// Support scheduled daily cron invocations (posts at least 1 article per category)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const querySecret = searchParams.get('secret');
    const authHeader = req.headers.get('authorization');
    const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const providedSecret = querySecret || bearerSecret;

    // Strict security validation for cron runner
    if (!process.env.CRON_SECRET || providedSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized cron trigger' }, { status: 401 });
    }

    const perCategoryParam = Number(searchParams.get('perCategory') || '1');
    const perCategory = Number.isFinite(perCategoryParam)
      ? Math.min(Math.max(perCategoryParam, 1), 3)
      : 1;

    const categories = await prisma.category.findMany({
      orderBy: { orderIndex: 'asc' },
      select: { slug: true, name: true },
    });

    const allStories = [];
    const errors: Array<{ category: string; error: string }> = [];

    for (const cat of categories) {
      try {
        const stories = await runAIEditorialAgent({
          count: perCategory,
          publishDirectly: true,
          categorySlug: cat.slug,
        });
        allStories.push(...stories);
      } catch (err: any) {
        errors.push({ category: cat.slug, error: err?.message || 'Generation failed' });
      }
    }

    return NextResponse.json({
      success: allStories.length > 0,
      mode: 'scheduled_daily_per_category',
      categoriesProcessed: categories.length,
      perCategory,
      totalPublished: allStories.length,
      stories: allStories,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
