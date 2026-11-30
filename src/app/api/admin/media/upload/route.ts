import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import sharp from 'sharp';
import crypto from 'crypto';
import { put } from '@vercel/blob';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'অননুমোদিত অনুরোধ (Unauthorized)' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const cropX = parseFloat((formData.get('cropX') as string) || '0');
    const cropY = parseFloat((formData.get('cropY') as string) || '0');
    const cropWidth = parseFloat((formData.get('cropWidth') as string) || '0');
    const cropHeight = parseFloat((formData.get('cropHeight') as string) || '0');
    const naturalWidth = parseFloat((formData.get('naturalWidth') as string) || '0');
    const naturalHeight = parseFloat((formData.get('naturalHeight') as string) || '0');

    if (!file) {
      return NextResponse.json({ error: 'কোনো ছবি পাওয়া যায়নি' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Initial sharp instance
    let imageProcessor = sharp(buffer);
    const metadata = await imageProcessor.metadata();

    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: 'ছবির মেটাডেটা পড়তে ব্যর্থ হয়েছে' }, { status: 400 });
    }

    // Apply 16:9 crop if crop parameters are specified
    if (cropWidth > 0 && cropHeight > 0 && naturalWidth > 0 && naturalHeight > 0) {
      const scaleX = metadata.width / naturalWidth;
      const scaleY = metadata.height / naturalHeight;

      const left = Math.max(0, Math.round(cropX * scaleX));
      const top = Math.max(0, Math.round(cropY * scaleY));
      const width = Math.min(metadata.width - left, Math.round(cropWidth * scaleX));
      const height = Math.min(metadata.height - top, Math.round(cropHeight * scaleY));

      if (width > 10 && height > 10) {
        imageProcessor = imageProcessor.extract({ left, top, width, height });
      }
    }

    // WebP compression & standard 16:9 1200x675 output sizing
    const compressedBuffer = await imageProcessor
      .resize(1200, 675, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();

    // Generate safe unique filename
    const uniqueId = crypto.randomBytes(16).toString('hex');
    const filename = `editorial-${Date.now()}-${uniqueId}.webp`;

    // Upload to Vercel Blob (persistent CDN storage — works in serverless)
    const token =
      process.env.PUBLIC_BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_READ_WRITE_TOKEN;

    const blobOptions: any = {
      access: 'public',
      contentType: 'image/webp',
    };

    if (token) {
      blobOptions.token = token;
    } else if (process.env.PUBLIC_BLOB_STORE_ID) {
      blobOptions.storeId = process.env.PUBLIC_BLOB_STORE_ID;
    }

    const blob = await put(`editorial-images/${filename}`, compressedBuffer, blobOptions);

    const publicUrl = blob.url;

    // Record into MediaAsset library in database
    await prisma.mediaAsset.create({
      data: {
        title: file.name,
        filename,
        fileUrl: publicUrl,
        mimeType: 'image/webp',
        sizeBytes: compressedBuffer.length,
        width: 1200,
        height: 675,
        uploadedById: session.userId,
      },
    });

    return NextResponse.json({
      success: true,
      url: publicUrl,
      sizeBytes: compressedBuffer.length,
      format: 'webp',
    });
  } catch (error: any) {
    console.error('Image upload & processing error:', error);
    return NextResponse.json({ error: error.message || 'ছবি প্রসেস করতে ব্যর্থ হয়েছে' }, { status: 500 });
  }
}

