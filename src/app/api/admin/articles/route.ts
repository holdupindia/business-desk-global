import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, canPublish, canApprove } from '@/lib/auth';
import { ArticleStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') as ArticleStatus | null;
  const categoryId = searchParams.get('categoryId');

  const whereClause: any = {};
  if (status) whereClause.status = status;
  if (categoryId) whereClause.categoryId = categoryId;

  // If role is REPORTER, show only their authored articles or unassigned drafts
  if (session.role === 'REPORTER') {
    whereClause.authorId = session.userId;
  }

  const articles = await prisma.article.findMany({
    where: whereClause,
    orderBy: { updatedAt: 'desc' },
    include: { category: true, region: true, author: true, assignedEditor: true },
  });

  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    const {
      title,
      subtitle,
      summary,
      contentHtml,
      categoryId,
      regionId,
      featuredImage,
      imageCaption,
      imageCredit,
      tags,
      isBreaking,
      isLeadStory,
      isFeatured,
      status = 'DRAFT',
    } = data;

    if (!title || !summary || !categoryId) {
      return NextResponse.json({ error: 'Title, summary, and category are mandatory' }, { status: 400 });
    }

    // Reporters cannot publish directly
    let targetStatus = status as ArticleStatus;
    if (session.role === 'REPORTER' && ['APPROVED', 'PUBLISHED', 'SCHEDULED'].includes(targetStatus)) {
      targetStatus = ArticleStatus.SUBMITTED_FOR_REVIEW;
    }

    // Generate unique slug
    const baseSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.article.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const article = await prisma.article.create({
      data: {
        title,
        subtitle,
        slug,
        summary,
        contentHtml: contentHtml || '<p></p>',
        categoryId,
        regionId: regionId || null,
        featuredImage: featuredImage || null,
        imageCaption: imageCaption || null,
        imageCredit: imageCredit || null,
        tags: tags || null,
        isBreaking: Boolean(isBreaking),
        isLeadStory: Boolean(isLeadStory),
        isFeatured: Boolean(isFeatured),
        status: targetStatus,
        publishedAt: targetStatus === 'PUBLISHED' ? new Date() : null,
        authorId: session.userId,
      },
    });

    // Write audit log
    try {
      const performerExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (performerExists) {
        await prisma.auditLog.create({
          data: {
            action: 'ARTICLE_CREATE',
            entityType: 'Article',
            entityId: article.id,
            performedById: session.userId,
            details: JSON.stringify({ title: article.title, status: article.status }),
          },
        });
      }
    } catch (auditErr) {
      console.warn('AuditLog write skipped for article create:', auditErr);
    }

    try {
      revalidatePath('/', 'layout');
    } catch (e) {
      console.warn('Revalidation skipped:', e);
    }

    return NextResponse.json({ success: true, article });
  } catch (err: any) {
    console.error('Article creation error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create article' }, { status: 500 });
  }
}

