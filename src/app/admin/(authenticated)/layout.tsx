import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminShell from './AdminShell';

export const dynamic = 'force-dynamic';

export default function AuthenticatedAdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  const token = cookieStore.get('admin_token')?.value;
  // No hardcoded fallback: if ADMIN_SESSION_SECRET is not configured, no
  // session is valid (fail closed). The old fallback was a fixed string
  // committed to the public repo, so anyone could forge an admin session.
  const validToken = process.env.ADMIN_SESSION_SECRET;

  if (!validToken || !token || token !== validToken) {
    redirect('/admin/login');
  }

  return <AdminShell>{children}</AdminShell>;
}
