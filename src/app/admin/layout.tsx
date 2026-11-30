import React from 'react';
import type { Metadata } from 'next';

// Admin pages must never be indexed: /admin/login was serving a 200 with
// "index, follow" and the homepage canonical despite robots.txt disallowing /admin.
export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default function AdminRootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
