import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const imageUrl = request.nextUrl.searchParams.get('url');
  if (!imageUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  try {
    const resolvedUrl = imageUrl.startsWith('/')
      ? new URL(imageUrl, request.nextUrl.origin).toString()
      : imageUrl;

    const res = await fetch(resolvedUrl);
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch image' }, { status: 502 });
    }

    const arrayBuffer = await res.arrayBuffer();
    const bwBuffer = await sharp(Buffer.from(arrayBuffer))
      .grayscale()
      .jpeg({ quality: 85 })
      .toBuffer();

    return new NextResponse(new Uint8Array(bwBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch (err) {
    console.error('OG image grayscale conversion failed:', err);
    return NextResponse.json({ error: 'Image processing failed' }, { status: 500 });
  }
}
