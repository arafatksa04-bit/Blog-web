import { NextRequest, NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/db';
import { validateAdminAuth, validateApiKey } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const isAdmin = validateAdminAuth(req);
    const isApiKey = validateApiKey(req);

    if (!isAdmin && !isApiKey.isValid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required to access site settings.' },
        { status: 401 }
      );
    }

    const settings = await getSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const isAdmin = validateAdminAuth(req);
    const isApiKey = validateApiKey(req);

    if (!isAdmin && !isApiKey.isValid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required to modify site settings.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const updated = await updateSettings(body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
