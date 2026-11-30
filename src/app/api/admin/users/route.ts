import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, canManageUsers } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export async function GET() {
  const session = await getSession();
  if (!session || !canManageUsers(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      bio: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !canManageUsers(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { email, name, role = 'REPORTER', password, bio } = await req.json();

    if (!email || !name || !password) {
      return NextResponse.json({ error: 'Email, name, and temporary password required' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return NextResponse.json({ error: 'A staff member with this email already exists' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        name,
        passwordHash,
        role: role as Role,
        bio: bio || null,
        isActive: true,
      },
      select: { id: true, email: true, name: true, role: true },
    });

    // Create audit log safely with check
    try {
      const performerExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (performerExists) {
        await prisma.auditLog.create({
          data: {
            action: 'USER_CREATE',
            entityType: 'User',
            entityId: newUser.id,
            performedById: session.userId,
            details: JSON.stringify({ email: newUser.email, role: newUser.role }),
          },
        });
      }
    } catch (auditErr) {
      console.warn('AuditLog write skipped:', auditErr);
    }

    return NextResponse.json({ success: true, user: newUser });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create user' }, { status: 500 });
  }
}

