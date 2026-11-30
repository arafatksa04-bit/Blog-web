import { NextRequest } from 'next/server';

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@arthoverse.com';

export function getExpectedApiKey(): string {
  return process.env.MUSE_API_KEY || '';
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || '';
}

export function validateApiKey(req: NextRequest): { isValid: boolean; error?: string } {
  const apiKeyHeader = req.headers.get('x-api-key') || req.headers.get('X-API-KEY');
  const authHeader = req.headers.get('authorization');

  let key = apiKeyHeader;
  if (!key && authHeader && authHeader.startsWith('Bearer ')) {
    key = authHeader.substring(7).trim();
  }

  if (!key) {
    return {
      isValid: false,
      error: 'Missing API key. Please provide X-API-KEY header or Bearer authorization.'
    };
  }

  const expectedKey = getExpectedApiKey();
  if (!expectedKey || key !== expectedKey) {
    return {
      isValid: false,
      error: 'Invalid API key. Check your Muse Agent credentials.'
    };
  }

  return { isValid: true };
}

export function validateAdminAuth(req: NextRequest): boolean {
  // Check session cookie or admin token
  const authCookie = req.cookies.get('admin_token')?.value;
  const authHeader = req.headers.get('x-admin-key');
  const apiKeyHeader = req.headers.get('x-api-key') || req.headers.get('X-API-KEY');

  const validToken = process.env.ADMIN_SESSION_SECRET || 'ptp_sec_jwt_auth_session_9281749812739';
  const expectedKey = getExpectedApiKey();

  if (authCookie === validToken || authHeader === validToken) {
    return true;
  }
  if (expectedKey && apiKeyHeader === expectedKey) {
    return true;
  }
  return false;
}
