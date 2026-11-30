import { NextRequest, NextResponse } from 'next/server';
import { getCategories, createCategory } from '@/lib/db';
import { validateApiKey, validateAdminAuth } from '@/lib/auth';
import { getClientIp, checkWriteRateLimit } from '@/lib/rateLimit';

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({
      success: true,
      data: categories
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkWriteRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too Many Requests', message: 'Rate limit exceeded.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfterSeconds || 60) } }
      );
    }

    const apiAuth = validateApiKey(req);
    const isAdmin = validateAdminAuth(req);

    if (!apiAuth.isValid && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required via X-API-KEY header.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: 'Validation Error', message: 'Category "name" is required.' },
        { status: 400 }
      );
    }

    const category = await createCategory(body);

    return NextResponse.json(
      {
        success: true,
        message: 'Category created successfully',
        data: category
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error', message: error.message },
      { status: 500 }
    );
  }
}
