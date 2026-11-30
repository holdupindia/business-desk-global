import { NextResponse } from 'next/server';
import { clearSession, getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST() {
  const session = await getSession();
  if (session) {
    try {
      // Look up if user still exists in current database before creating foreign key log
      const userExists = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true },
      });

      if (userExists) {
        await prisma.auditLog.create({
          data: {
            action: 'USER_LOGOUT',
            entityType: 'User',
            entityId: session.userId,
            performedById: session.userId,
          },
        });
      }
    } catch (e) {
      console.warn('Logout audit log skipped:', e);
    }
  }

  await clearSession();
  return NextResponse.json({ success: true });
}

