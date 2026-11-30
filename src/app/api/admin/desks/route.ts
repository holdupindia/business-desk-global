import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, canManageDesks } from '@/lib/auth';
import { Role } from '@prisma/client';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const assignments = await prisma.deskAssignment.findMany({
    include: { user: true, category: true, region: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ assignments });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !canManageDesks(session.role)) {
    return NextResponse.json({ error: 'Forbidden: Insufficient privileges to assign desks' }, { status: 403 });
  }

  try {
    const { userId, categoryId, regionId, role = 'SECTION_EDITOR', canApprove = true, canPublish = false } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User is required for assignment' }, { status: 400 });
    }

    // In Prisma @@unique with nullable fields (like categoryId/regionId),
    // upserting directly with null can fail in compound unique constraints.
    // We look up first, then update or create.
    const existing = await prisma.deskAssignment.findFirst({
      where: {
        userId,
        categoryId: categoryId || null,
        regionId: regionId || null,
      },
    });

    let assignment;
    if (existing) {
      assignment = await prisma.deskAssignment.update({
        where: { id: existing.id },
        data: {
          role: role as Role,
          canApprove: Boolean(canApprove),
          canPublish: Boolean(canPublish),
        },
        include: { user: true, category: true, region: true },
      });
    } else {
      assignment = await prisma.deskAssignment.create({
        data: {
          userId,
          categoryId: categoryId || null,
          regionId: regionId || null,
          role: role as Role,
          canApprove: Boolean(canApprove),
          canPublish: Boolean(canPublish),
        },
        include: { user: true, category: true, region: true },
      });
    }

    try {
      const performerExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (performerExists) {
        await prisma.auditLog.create({
          data: {
            action: 'DESK_ASSIGNMENT_UPDATE',
            entityType: 'DeskAssignment',
            entityId: assignment.id,
            performedById: session.userId,
            details: JSON.stringify({ userId, categoryId, regionId, role }),
          },
        });
      }
    } catch (auditErr) {
      console.warn('AuditLog write skipped for desk assignment:', auditErr);
    }

    return NextResponse.json({ success: true, assignment });
  } catch (err: any) {
    console.error('Desk assignment error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update desk assignment' }, { status: 500 });
  }
}

