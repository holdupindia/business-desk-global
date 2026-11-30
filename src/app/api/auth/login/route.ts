import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'Invalid email or credentials' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or credentials' }, { status: 401 });
    }

    await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Write audit log (safely try/catch so write-protected databases like read-only sqlite don't block login)
    try {
      await prisma.auditLog.create({
        data: {
          action: 'USER_LOGIN',
          entityType: 'User',
          entityId: user.id,
          performedById: user.id,
          details: JSON.stringify({ email: user.email, role: user.role }),
        },
      });
    } catch (auditErr) {
      console.warn('AuditLog write skipped (read-only filesystem):', auditErr);
    }

    return NextResponse.json({ success: true, role: user.role, name: user.name });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ 
      error: 'Internal server error during authentication',
      details: error?.message || String(error)
    }, { status: 500 });
  }
}

