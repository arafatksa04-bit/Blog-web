import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_EMAIL, getExpectedAdminPassword } from '@/lib/auth';
import { getClientIp, checkLoginRateLimit, recordFailedLogin, resetLoginAttempts } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = checkLoginRateLimit(ip);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too Many Requests',
          message: `Too many failed login attempts. Please try again in ${Math.ceil((rateCheck.retryAfterSeconds || 60) / 60)} minutes.`
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateCheck.retryAfterSeconds || 60)
          }
        }
      );
    }

    const { email, password } = await req.json();
    const expectedPassword = getExpectedAdminPassword();

    const isMatch =
      expectedPassword &&
      password === expectedPassword &&
      (email === ADMIN_EMAIL || email === 'admin@arthoverse.com' || email === 'admin@protechpulse.com');

    if (isMatch) {
      resetLoginAttempts(ip);

      const token = process.env.ADMIN_SESSION_SECRET || 'ptp_sec_jwt_auth_session_9281749812739';

      const response = NextResponse.json({
        success: true,
        message: 'Login successful',
        user: {
          email: email,
          role: 'admin',
          name: 'Site Administrator'
        }
      });

      // Set hardened cookie
      response.cookies.set('admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      });

      return response;
    }

    recordFailedLogin(ip);

    return NextResponse.json(
      { success: false, message: 'Invalid email or password.' },
      { status: 401 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Authentication failed.' },
      { status: 500 }
    );
  }
}
