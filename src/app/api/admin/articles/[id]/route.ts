import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, canPublish, canApprove } from '@/lib/auth';
import { ArticleStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      category: true,
      region: true,
      author: true,
      assignedEditor: true,
      comments: { include: { user: true }, orderBy: { createdAt: 'desc' } },
    },
  });

  if (!article) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }

  return NextResponse.json({ article });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }

  // Reporter access guard: can only edit their own draft or returned stories
  if (session.role === 'REPORTER' && existing.authorId !== session.userId) {
    return NextResponse.json({ error: 'Forbidden: You cannot edit another reporter’s story' }, { status: 403 });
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
      status,
      editorialComment,
    } = data;

    let targetStatus = (status as ArticleStatus) || existing.status;

    // Permissions logic on status transitions
    if (targetStatus === 'PUBLISHED' && !canPublish(session.role)) {
      return NextResponse.json({ error: 'Forbidden: You do not possess publishing authority' }, { status: 403 });
    }
    if (targetStatus === 'APPROVED' && !canApprove(session.role)) {
      return NextResponse.json({ error: 'Forbidden: You do not possess approval authority' }, { status: 403 });
    }

    const updated = await prisma.article.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        subtitle: subtitle !== undefined ? subtitle : existing.subtitle,
        summary: summary ?? existing.summary,
        contentHtml: contentHtml ?? existing.contentHtml,
        categoryId: categoryId ?? existing.categoryId,
        regionId: regionId !== undefined ? regionId : existing.regionId,
        featuredImage: featuredImage !== undefined ? featuredImage : existing.featuredImage,
        imageCaption: imageCaption !== undefined ? imageCaption : existing.imageCaption,
        imageCredit: imageCredit !== undefined ? imageCredit : existing.imageCredit,
        tags: tags !== undefined ? tags : existing.tags,
        isBreaking: isBreaking !== undefined ? Boolean(isBreaking) : existing.isBreaking,
        isLeadStory: isLeadStory !== undefined ? Boolean(isLeadStory) : existing.isLeadStory,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : existing.isFeatured,
        status: targetStatus,
        publishedAt: targetStatus === 'PUBLISHED' && !existing.publishedAt ? new Date() : existing.publishedAt,
      },
    });

    // Record editorial comment if provided
    if (editorialComment && editorialComment.trim()) {
      await prisma.articleComment.create({
        data: {
          articleId: id,
          userId: session.userId,
          content: editorialComment.trim(),
        },
      });
    }

    // Save revision history snapshot
    await prisma.articleRevision.create({
      data: {
        articleId: id,
        title: updated.title,
        summary: updated.summary,
        contentHtml: updated.contentHtml,
        changedById: session.userId,
        changeReason: `Status: ${targetStatus}`,
      },
    });

    // Audit log
    try {
      const performerExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (performerExists) {
        await prisma.auditLog.create({
          data: {
            action: 'ARTICLE_UPDATE',
            entityType: 'Article',
            entityId: id,
            performedById: session.userId,
            details: JSON.stringify({ previousStatus: existing.status, newStatus: targetStatus }),
          },
        });
      }
    } catch (auditErr) {
      console.warn('AuditLog write skipped for article update:', auditErr);
    }

    try {
      revalidatePath('/', 'layout');
    } catch (e) {
      console.warn('Revalidation skipped:', e);
    }

    return NextResponse.json({ success: true, article: updated });
  } catch (err: any) {
    console.error('Update article error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update article' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Only Admin, Super Admin, or Author (if reporter) can delete
  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'প্রতিবেদনটি পাওয়া যায়নি' }, { status: 404 });
  }

  if (session.role === 'REPORTER' && existing.authorId !== session.userId) {
    return NextResponse.json({ error: 'অন্য প্রতিবেদকের সংবাদ মুছে ফেলার অনুমতি নেই' }, { status: 403 });
  }

  try {
    // Delete related child records first if cascading is not automatic
    await prisma.articleComment.deleteMany({ where: { articleId: id } });
    await prisma.articleRevision.deleteMany({ where: { articleId: id } });

    await prisma.article.delete({ where: { id } });

    // Safe audit log write
    try {
      const performerExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (performerExists) {
        await prisma.auditLog.create({
          data: {
            action: 'ARTICLE_DELETE',
            entityType: 'Article',
            entityId: id,
            performedById: session.userId,
            details: JSON.stringify({ title: existing.title }),
          },
        });
      }
    } catch (auditErr) {
      console.warn('AuditLog write skipped for article delete:', auditErr);
    }

    try {
      revalidatePath('/', 'layout');
    } catch (e) {
      console.warn('Revalidation skipped:', e);
    }

    return NextResponse.json({ success: true, message: 'প্রতিবেদনটি সফলভাবে মুছে ফেলা হয়েছে' });
  } catch (err: any) {
    console.error('Delete article error:', err);
    return NextResponse.json({ error: err.message || 'প্রতিবেদন মুছে ফেলতে ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

