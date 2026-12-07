import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const { status } = await req.json();
    const application = await prisma.founderApplication.update({
      where: { id },
      data: { status: String(status || 'REVIEWED') },
    });
    return NextResponse.json({ application });
  } catch (err) {
    console.error('Update application error:', err);
    return NextResponse.json({ error: 'Failed to update application.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await prisma.founderApplication.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete application error:', err);
    return NextResponse.json({ error: 'Failed to delete application.' }, { status: 500 });
  }
}
