import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ensureFoundersSeeded } from '@/lib/founders-seed';

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await ensureFoundersSeeded();

  const [founders, applications] = await Promise.all([
    prisma.founder.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
    prisma.founderApplication.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  return NextResponse.json({ founders, applications });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const role = String(body.role || 'Founder').trim();
    const company = String(body.company || '').trim();
    const industry = String(body.industry || 'Technology').trim();
    const stage = String(body.stage || 'Early Stage').trim();
    const location = String(body.location || 'India').trim();
    const portrait = String(body.portrait || '/images/founders/kumaresh-singha.jpg').trim();
    const imgPosition = String(body.imgPosition || 'object-center').trim();
    const youtubeUrl = String(body.youtubeUrl || '').trim();
    const quote = String(body.quote || '').trim();
    const quoteHighlight = String(body.quoteHighlight || '').trim();
    const descriptor = String(body.descriptor || '').trim();
    const bio = String(body.bio || '').trim();

    if (!name || !company || !descriptor) {
      return NextResponse.json(
        { error: 'Name, company, and short descriptor are required.' },
        { status: 400 }
      );
    }

    const baseSlug = toSlug(body.slug || name);
    const existingCount = await prisma.founder.count();
    const recordId =
      String(body.recordId || '').trim() ||
      `REC-${String(existingCount + 1).padStart(3, '0')}`;

    const themes = Array.isArray(body.themes)
      ? JSON.stringify(body.themes)
      : JSON.stringify(
          String(body.themes || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );

    const writtenProfile = Array.isArray(body.writtenProfile)
      ? JSON.stringify(body.writtenProfile)
      : JSON.stringify(
          String(body.writtenProfile || bio)
            .split('\n\n')
            .map((s) => s.trim())
            .filter(Boolean)
        );

    const milestones = Array.isArray(body.milestones)
      ? JSON.stringify(body.milestones)
      : JSON.stringify([]);

    const founder = await prisma.founder.create({
      data: {
        recordId,
        slug: baseSlug,
        name,
        role,
        company,
        industry,
        stage,
        location,
        portrait,
        imgPosition,
        youtubeUrl,
        quote: quote || descriptor,
        quoteHighlight,
        descriptor,
        bio: bio || descriptor,
        themes,
        milestones,
        writtenProfile,
        featuredInHero: Boolean(body.featuredInHero),
        featuredInClub: body.featuredInClub !== undefined ? Boolean(body.featuredInClub) : true,
        published: body.published !== undefined ? Boolean(body.published) : true,
        sortOrder: Number(body.sortOrder ?? existingCount + 1),
      },
    });

    return NextResponse.json({ founder }, { status: 201 });
  } catch (err) {
    console.error('Create founder error:', err);
    return NextResponse.json({ error: 'Failed to create founder.' }, { status: 500 });
  }
}
