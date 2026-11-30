import { NextRequest, NextResponse } from 'next/server';
import { validateAdminAuth, ADMIN_EMAIL } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const isAuthenticated = validateAdminAuth(req);

  if (!isAuthenticated) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      email: ADMIN_EMAIL,
      role: 'admin',
      name: 'Site Administrator'
    }
  });
}
