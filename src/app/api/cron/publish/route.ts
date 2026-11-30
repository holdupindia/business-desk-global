import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Endpoint can be triggered by external cron, Vercel Cron, or server daemon
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET || 'banglar-cron-secret-key';

  if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized cron caller' }, { status: 401 });
  }

  const now = new Date();

  // Find all scheduled articles whose publication time has arrived
  const pendingArticles = await prisma.article.findMany({
    where: {
      status: 'SCHEDULED',
      scheduledFor: { lte: now },
    },
  });

  const publishedIds: string[] = [];

  for (const article of pendingArticles) {
    await prisma.article.update({
      where: { id: article.id },
      data: {
        status: 'PUBLISHED',
        publishedAt: article.scheduledFor || now,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'SCHEDULED_PUBLISH_EXECUTE',
        entityType: 'Article',
        entityId: article.id,
        details: JSON.stringify({ scheduledFor: article.scheduledFor, publishedAt: now }),
      },
    });

    publishedIds.push(article.id);
  }

  return NextResponse.json({
    success: true,
    publishedCount: publishedIds.length,
    publishedIds,
    timestamp: now.toISOString(),
  });
}

