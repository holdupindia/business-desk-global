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
    const body = await req.json();

    const data: Record<string, unknown> = {};
    const stringFields = [
      'name',
      'role',
      'company',
      'industry',
      'stage',
      'location',
      'portrait',
      'imgPosition',
      'youtubeUrl',
      'quote',
      'quoteHighlight',
      'descriptor',
      'bio',
      'recordId',
      'slug',
    ];
    for (const key of stringFields) {
      if (body[key] !== undefined) data[key] = String(body[key]).trim();
    }

    const boolFields = ['featuredInHero', 'featuredInClub', 'published'];
    for (const key of boolFields) {
      if (body[key] !== undefined) data[key] = Boolean(body[key]);
    }

    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder);

    const founder = await prisma.founder.update({
      where: { id },
      data,
    });

    return NextResponse.json({ founder });
  } catch (err) {
    console.error('Update founder error:', err);
    return NextResponse.json({ error: 'Failed to update founder.' }, { status: 500 });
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
    await prisma.founder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete founder error:', err);
    return NextResponse.json({ error: 'Failed to delete founder.' }, { status: 500 });
  }
}
