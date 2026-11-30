import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, canPublish } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !canPublish(session.role)) {
    return NextResponse.json({ error: 'Unauthorized: Publishing authority required' }, { status: 403 });
  }

  try {
    const { isBreaking, breakingPriority, articleId, alertHeadline, expiresHours } = await req.json();

    const expiresAt = expiresHours
      ? new Date(Date.now() + Number(expiresHours) * 60 * 60 * 1000)
      : null;

    const updated = await prisma.article.update({
      where: { id: articleId },
      data: {
        isBreaking: Boolean(isBreaking),
        breakingPriority: Number(breakingPriority) || 1,
        breakingExpiresAt: expiresAt,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'BREAKING_ALERT_SET',
        entityType: 'Article',
        entityId: articleId,
        performedById: session.userId,
        details: JSON.stringify({ isBreaking, breakingPriority, expiresAt }),
      },
    });

    return NextResponse.json({ success: true, article: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update breaking alert' }, { status: 500 });
  }
}

