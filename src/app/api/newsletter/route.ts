import { NextRequest, NextResponse } from 'next/server';
import { addSubscriber } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, source } = await req.json();
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const res = await addSubscriber(email, source || 'website_footer');
    return NextResponse.json(res);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Could not process newsletter signup.' },
      { status: 500 }
    );
  }
}
