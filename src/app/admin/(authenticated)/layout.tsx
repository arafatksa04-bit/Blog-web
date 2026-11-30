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
  const validToken = process.env.ADMIN_SESSION_SECRET || 'ptp_sec_jwt_auth_session_9281749812739';

  if (!token || token !== validToken) {
    redirect('/admin/login');
  }

  return <AdminShell>{children}</AdminShell>;
}
