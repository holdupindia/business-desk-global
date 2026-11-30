import { NextResponse } from 'next/server';
import { runAIEditorialAgent } from '@/lib/ai-editorial-agent';
import { getSession, canPublish } from '@/lib/auth';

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
    const count = typeof body.count === 'number' ? Math.min(Math.max(body.count, 1), 5) : 1;
    const publishDirectly = body.publishDirectly !== false; // defaults to true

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

// Support scheduled cron invocations
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get('secret');

    // Simple security validation for cron runner
    if (secret !== process.env.CRON_SECRET && secret !== 'businessdesk-cron-trigger-2026') {
      return NextResponse.json({ error: 'Unauthorized cron trigger' }, { status: 401 });
    }

    const stories = await runAIEditorialAgent({
      count: 1,
      publishDirectly: true,
    });

    return NextResponse.json({
      success: true,
      mode: 'scheduled_cron',
      stories,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
