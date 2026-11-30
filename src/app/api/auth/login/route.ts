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
      email === ADMIN_EMAIL;

    if (isMatch) {
      resetLoginAttempts(ip);

      // No hardcoded fallback: if ADMIN_SESSION_SECRET is not configured,
      // refuse to issue a session (fail closed).
      const sessionSecret = process.env.ADMIN_SESSION_SECRET;
      if (!sessionSecret) {
        return NextResponse.json(
          {
            success: false,
            error: 'Server misconfiguration',
            message: 'Admin session secret is not configured. Set ADMIN_SESSION_SECRET in Vercel and redeploy.'
          },
          { status: 500 }
        );
      }
      const token = sessionSecret;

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
