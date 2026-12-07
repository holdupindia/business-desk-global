import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const enquiryType = String(body.enquiryType || 'Founder Application').trim();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const company = String(body.company || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !phone || !company) {
      return NextResponse.json(
        { error: 'Name, email, mobile number, and company are required.' },
        { status: 400 }
      );
    }

    const application = await prisma.founderApplication.create({
      data: {
        enquiryType,
        name,
        email,
        phone,
        company,
        message,
      },
    });

    return NextResponse.json({ success: true, id: application.id }, { status: 201 });
  } catch (err) {
    console.error('Founder application error:', err);
    return NextResponse.json(
      { error: 'Failed to submit application.' },
      { status: 500 }
    );
  }
}
