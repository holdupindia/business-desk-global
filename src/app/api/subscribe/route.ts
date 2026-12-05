import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const subscribeSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  name: z.string().min(2, 'Please enter your name.').max(100),
  plan: z.enum(['daily-brief', 'pro-desk', 'enterprise']).default('daily-brief'),
  topics: z.array(z.string()).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid subscription details.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const { email, name, plan, topics } = parsed.data;

    return NextResponse.json({
      success: true,
      message: 'Subscription confirmed.',
      subscriber: {
        email,
        name,
        plan,
        topics,
        subscribedAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Unable to process subscription. Please try again.' },
      { status: 500 }
    );
  }
}
